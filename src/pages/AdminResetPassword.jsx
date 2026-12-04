import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase.js";

export default function AdminResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (active) setReady(Boolean(session));
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active && session) setReady(true);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (password.length < 8) return setError("Choisis au moins 8 caractères.");
    if (password !== confirm) return setError("Les deux mots de passe ne correspondent pas.");
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) return setError("Le lien a expiré ou n’est plus valide. Demande un nouveau lien.");
    setNotice("Mot de passe modifié. Tu peux maintenant te connecter.");
    await supabase.auth.signOut();
    setTimeout(() => navigate("/admin/login", { replace: true }), 1200);
  }

  return (
    <main className="page">
      <article className="pass">
        <h1>Nouveau mot de passe</h1>
        <div className="tear" aria-hidden="true" />
        {!ready ? (
          <>
            <p className="hint">Le lien de récupération est invalide ou expiré.</p>
            <Link className="link" to="/admin/login">Retour à la connexion</Link>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="password">Nouveau mot de passe</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password" minLength={8} required />
            <label htmlFor="confirm">Confirmer le mot de passe</label>
            <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password" minLength={8} required />
            <button type="submit" disabled={loading}>{loading ? "Enregistrement…" : "Modifier le mot de passe"}</button>
            {error && <p className="error" role="alert">{error}</p>}
            {notice && <p className="hint" role="status">{notice}</p>}
          </form>
        )}
      </article>
    </main>
  );
}
