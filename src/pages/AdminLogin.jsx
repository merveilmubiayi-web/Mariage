import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase.js";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (authError) return setError("E-mail ou mot de passe incorrect.");
    navigate("/admin", { replace: true });
  }

  async function sendRecovery() {
    setError("");
    setNotice("");
    if (!email.trim()) return setError("Saisis d’abord ton adresse e-mail.");
    setLoading(true);
    const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });
    setLoading(false);
    if (recoveryError) return setError("Impossible d’envoyer le lien. Réessaie dans un instant.");
    setNotice("Lien envoyé. Ouvre ton e-mail et utilise le dernier message reçu pour créer ton nouveau mot de passe.");
  }

  return (
    <main className="page">
      <article className="pass">
        <h1>Espace des mariés</h1>
        <div className="tear" aria-hidden="true" />
        <form onSubmit={handleSubmit}>
          <label htmlFor="email">E-mail</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            autoComplete="email" required />
          <label htmlFor="password">Mot de passe</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password" required />
          <button type="submit" disabled={loading}>{loading ? "Patiente…" : "Se connecter"}</button>
          <button type="button" className="link" disabled={loading} onClick={sendRecovery}>
            Mot de passe oublié ?
          </button>
          {error && <p className="error" role="alert">{error}</p>}
          {notice && <p className="hint" role="status">{notice}</p>}
        </form>
      </article>
    </main>
  );
}
