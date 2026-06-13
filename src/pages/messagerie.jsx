import { useState, useEffect, useRef } from 'react';
import { PaperAirplaneIcon, MagnifyingGlassIcon, PaperClipIcon, PhotoIcon } from '@heroicons/react/24/outline';
import { format, isToday, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

export default function MessagerieEntreprise() {
  const [conversations, setConversations] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [activeTab, setActiveTab] = useState('chats'); // 'chats' or 'contacts'

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);

  const API_BASE = 'http://localhost:5000';

  // ==================== FETCH DATA ====================
  const fetchData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const [convRes, contactRes] = await Promise.all([
        fetch(`${API_BASE}/api/messagerie/conversations`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_BASE}/api/messagerie/contacts`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      const convData = await convRes.json();
      const contactData = await contactRes.json();
      
      // Update conversations without losing selection if possible
      setConversations(Array.isArray(convData) ? convData : []);
      setContacts(Array.isArray(contactData) ? contactData : []);
    } catch (error) {
      console.error('Erreur chargement données:', error);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const fetchMessages = async (conversation_id) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/api/messagerie/${conversation_id}/messages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      // Only update if data actually changed to avoid re-renders
      if (JSON.stringify(data) !== JSON.stringify(messages)) {
        setMessages(data);
      }
    } catch (error) {
      console.error('Erreur chargement messages:', error);
    }
  };

  useEffect(() => {
    fetchData();
    
    // Polling every 10 seconds (reduced from 5s for stability)
    const interval = setInterval(() => {
      fetchData(false);
    }, 10000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedConv) {
      fetchMessages(selectedConv.id);
      markMessagesAsRead(selectedConv.id);
      
      // Toujours descendre en bas quand on ouvre une nouvelle conversation
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
      }, 100);
      
      const msgInterval = setInterval(() => {
        fetchMessages(selectedConv.id);
      }, 5000); // Reduced from 3s for stability
      
      return () => clearInterval(msgInterval);
    }
  }, [selectedConv]);

  useEffect(() => {
    // Scroll intelligent : ne descend que si l'utilisateur est déjà vers le bas
    const container = messagesContainerRef.current;
    if (container) {
      const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 150;
      if (isNearBottom) {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
    }
  }, [messages]);

  const markMessagesAsRead = async (conversation_id) => {
    const token = localStorage.getItem('token');
    try {
      await fetch(`${API_BASE}/api/messagerie/read`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ conversation_id })
      });
    } catch {}
  };

  const startConversation = async (counterpartId) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/api/messagerie/conversation/get-or-create`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ counterpartId })
      });
      const data = await res.json();
      await fetchData(false);
      
      const newConv = { id: data.id, counterpart_name: contacts.find(c => c.id === counterpartId)?.name };
      setSelectedConv(newConv);
      setActiveTab('chats');
    } catch (error) {
      console.error('Erreur démarrage conversation:', error);
    }
  };

  // ==================== SEND MESSAGE ====================
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConv || sending) return;
    setSending(true);
    const token = localStorage.getItem('token');
    const tempMessage = {
      id: Date.now(),
      conversation_id: selectedConv.id,
      expediteur_type: 'ENTREPRISE',
      contenu: newMessage.trim(),
      created_at: new Date().toISOString()
    };
    setMessages((prev) => [...prev, tempMessage]);
    setNewMessage('');
    
    // Forcer le scroll en bas quand on envoie un message
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);

    try {
      await fetch(`${API_BASE}/api/messagerie/message`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          conversation_id: selectedConv.id,
          expediteur_type: 'ENTREPRISE',
          contenu: tempMessage.contenu
        })
      });
      fetchMessages(selectedConv.id);
    } catch (error) {
      console.error('Erreur envoi message:', error);
    } finally {
      setSending(false);
    }
  };

  // ==================== UPLOAD FILE ====================
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedConv) return;
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('conversation_id', selectedConv.id);
    formData.append('expediteur_type', 'ENTREPRISE');
    try {
      const res = await fetch(`${API_BASE}/api/messagerie/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        fetchMessages(selectedConv.id);
      }
    } catch (error) {
      console.error('Erreur upload:', error);
    }
    e.target.value = '';
  };

  const formatMessageDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isToday(d)) return format(d, 'HH:mm');
    if (isYesterday(d)) return `Hier ${format(d, 'HH:mm')}`;
    return format(d, 'dd/MM/yyyy HH:mm', { locale: fr });
  };

  const filteredConversations = conversations.filter((c) =>
    c.counterpart_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredContacts = contacts.filter((c) =>
    c.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const hasUnread = conversations.some(c => c.unread > 0);

  return (
    <>
      <Sidebar />
      <main className="md:ml-64 pt-28 pb-12 px-4 lg:px-8 bg-gray-50 min-h-screen font-sans">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight">Messagerie</h1>
              <p className="text-gray-500 font-medium">Communiquez avec l'administration universitaire.</p>
            </div>
            <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100 relative">
               <button 
                onClick={() => setActiveTab('chats')}
                className={`px-6 py-2 rounded-xl text-sm font-bold transition-all relative ${activeTab === 'chats' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-500 hover:bg-gray-50'}`}
               >
                 Discussions
                 {hasUnread && <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-sm" />}
               </button>
               <button 
                onClick={() => setActiveTab('contacts')}
                className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'contacts' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-500 hover:bg-gray-50'}`}
               >
                 Contacts
               </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden h-[calc(100vh-220px)] flex">
            {/* List Sidebar */}
            <div className="w-80 border-r border-gray-100 flex flex-col bg-gray-50">
              <div className="p-4">
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-2">
                {loading && conversations.length === 0 ? (
                  <div className="flex justify-center py-8">
                    <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (
                  activeTab === 'chats' ? (
                    filteredConversations.length > 0 ? (
                      filteredConversations.map((conv) => (
                        <div
                          key={conv.id}
                          onClick={() => setSelectedConv(conv)}
                          className={`p-3 mb-1 rounded-xl cursor-pointer transition-all flex items-center gap-3 ${selectedConv?.id === conv.id ? 'bg-indigo-50 border border-indigo-200' : 'hover:bg-gray-100'}`}
                        >
                          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold text-sm">
                            {(conv.counterpart_name || 'U').charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-0.5">
                              <h3 className="font-semibold text-gray-900 truncate text-sm">{conv.counterpart_name}</h3>
                              <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">
                                {formatMessageDate(conv.lastMessageAt)}
                              </span>
                            </div>
                            <p className={`text-xs truncate ${conv.unread > 0 ? 'text-indigo-600 font-semibold' : 'text-gray-500'}`}>
                              {conv.lastMessage || "Nouvelle discussion"}
                            </p>
                          </div>
                          {conv.unread > 0 && (
                            <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-[10px] text-white font-semibold">
                              {conv.unread}
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-xl mx-auto mb-3">�</div>
                        <p className="text-gray-500 text-sm mb-3">Aucune discussion en cours.</p>
                        <button 
                          onClick={() => setActiveTab('contacts')}
                          className="text-indigo-600 font-semibold text-sm hover:underline"
                        >
                          Démarrer une conversation
                        </button>
                      </div>
                    )
                  ) : (
                    filteredContacts.map((contact) => (
                      <div
                        key={contact.id}
                        onClick={() => startConversation(contact.id)}
                        className="p-3 mb-1 rounded-xl cursor-pointer transition-all hover:bg-gray-100 flex items-center gap-3"
                      >
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-semibold text-sm">
                          {(contact.name || 'U').charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 text-sm">{contact.name}</h3>
                          <p className="text-[10px] text-green-600 font-semibold flex items-center gap-1 mt-0.5">
                            <span className="w-1.5 h-1.5 bg-green-600 rounded-full" />
                            Administrateur
                          </p>
                        </div>
                      </div>
                    ))
                  )
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-white">
              {selectedConv ? (
                <>
                  <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3 bg-white sticky top-0 z-10">
                    <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-semibold text-sm">
                      {(selectedConv.counterpart_name || 'U').charAt(0)}
                    </div>
                    <div>
                      <h2 className="font-semibold text-gray-900">{selectedConv.counterpart_name}</h2>
                      <div className="flex items-center gap-1.5 text-[10px] text-green-600 font-semibold mt-0.5">
                        <span className="w-1.5 h-1.5 bg-green-600 rounded-full" />
                        En ligne
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50" ref={messagesContainerRef}>
                    {messages.map((msg) => {
                      const isMe = msg.expediteur_type === 'ENTREPRISE';
                      return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[70%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${isMe ? 'bg-indigo-600 text-white rounded-br-md' : 'bg-white text-gray-700 border border-gray-200 rounded-bl-md'}`}>
                            {msg.contenu && <p>{msg.contenu}</p>}
                            {msg.fichier && (
                              <div className={msg.contenu ? 'mt-2' : ''}>
                                {msg.fichier.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                  <img src={`${API_BASE}${msg.fichier}`} alt="attachment" className="rounded-xl max-w-full" />
                                ) : (
                                  <a href={`${API_BASE}${msg.fichier}`} target="_blank" rel="noreferrer" className={`flex items-center gap-2 p-2 rounded-lg border ${isMe ? 'bg-white/10 border-white/20 text-white' : 'bg-gray-100 border-gray-200 text-indigo-600'}`}>
                                    <PaperClipIcon className="w-4 h-4" />
                                    <span className="font-medium text-xs truncate">{msg.fichier.split('/').pop()}</span>
                                  </a>
                                )}
                              </div>
                            )}
                            <div className={`text-[10px] mt-1 opacity-60 text-right ${isMe ? 'text-indigo-100' : 'text-gray-400'}`}>
                              {formatMessageDate(msg.created_at)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>

                  <div className="p-4 border-t border-gray-100 bg-white">
                    <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-2 border border-gray-200">
                      <div className="flex gap-1">
                        <button onClick={() => imageInputRef.current?.click()} className="p-2 hover:bg-gray-200 rounded-lg text-gray-500 hover:text-indigo-600 transition-colors">
                          <PhotoIcon className="w-5 h-5" />
                        </button>
                        <button onClick={() => fileInputRef.current?.click()} className="p-2 hover:bg-gray-200 rounded-lg text-gray-500 hover:text-indigo-600 transition-colors">
                          <PaperClipIcon className="w-5 h-5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
                        placeholder="Écrivez votre message..."
                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm placeholder-gray-400"
                      />
                      <button onClick={sendMessage} disabled={!newMessage.trim() || sending} className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white p-2 rounded-lg transition-colors">
                        <PaperAirplaneIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                  <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center text-2xl mb-4">💬</div>
                  <h3 className="text-xl font-semibold text-gray-900">Vos Messages</h3>
                  <p className="text-gray-500 text-sm mt-2 max-w-xs">Sélectionnez une discussion ou parcourez l'annuaire des administrateurs pour commencer à échanger.</p>
                  <button 
                    onClick={() => setActiveTab('contacts')}
                    className="mt-6 px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Ouvrir l'annuaire
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
      <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
    </>
  );
}

