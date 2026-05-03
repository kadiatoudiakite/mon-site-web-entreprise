import { useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/entreprises";

export default function CreateEntreprise() {
  const [email, setEmail] = useState("");
  const [domaine, setDomaine] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !domaine || !description) {
      alert("Veuillez remplir tous les champs !");
      return;
    }

    try {
      const res = await axios.post(API_URL, { email, domaine, description });
      alert(res.data.message); // “Entreprise créée”
      setEmail("");
      setDomaine("");
      setDescription("");
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la création de l'entreprise");
    }
  };

  return (
    <div className="max-w-md mx-auto p-4 bg-white shadow rounded mt-10">
      <h1 className="text-2xl font-bold mb-4">Créer votre entreprise</h1>
      <form onSubmit={handleSubmit} className="flex flex-col">
        <input
          type="email"
          placeholder="Email professionnel"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border p-2 mb-2 rounded"
        />
        <input
          type="text"
          placeholder="Domaine d'activité"
          value={domaine}
          onChange={(e) => setDomaine(e.target.value)}
          className="border p-2 mb-2 rounded"
        />
        <textarea
          placeholder="Présentez votre entreprise"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border p-2 mb-2 rounded"
        />
        <button
          type="submit"
          className="bg-purple-600 text-white p-2 rounded hover:bg-purple-700"
        >
          Envoyer ma demande
        </button>
      </form>
    </div>
  );
}