import React, { useState } from 'react';

interface OriginGateModalProps {
  open: boolean;
  mode: 'login' | 'register';
  statusText: string;
  busy: boolean;
  onModeChange: (mode: 'login' | 'register') => void;
  onSubmit: (payload: {
    action: 'login' | 'register';
    name: string;
    password: string;
    email: string;
    founderCode?: string;
  }) => Promise<{ ok: boolean; registered?: boolean }>;
  onContinueGuest: () => void;
  onRecoverPassword: () => void;
}

export const OriginGateModal: React.FC<OriginGateModalProps> = ({
  open,
  mode,
  statusText,
  busy,
  onModeChange,
  onSubmit,
  onContinueGuest,
  onRecoverPassword,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [founderCode, setFounderCode] = useState('');
  const [localMsg, setLocalMsg] = useState('');

  if (!open) return null;

  const isReg = mode === 'register';
  const showFounder = isReg && name.trim().toLowerCase() === 'sabino~gian';
  const displayMsg = localMsg || statusText;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const n = name.trim();
    const pattern = isReg ? /^[a-z0-9_-]{3,12}$/i : /^[a-z0-9_-]{3,20}$/i;
    if (!pattern.test(n) && n.toLowerCase() !== 'sabino~gian') {
      setLocalMsg(
        isReg
          ? 'Usuario: 3–12 caracteres. Letras, números, guion o _. Sin espacios.'
          : 'Comprueba el usuario de tu cuenta.',
      );
      return;
    }
    if (pass.length < 8 || pass.length > 128) {
      setLocalMsg('Contraseña: 8–128 caracteres.');
      return;
    }
    if (isReg) {
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
      if (!validEmail || pass !== confirmPass) {
        setLocalMsg('Comprueba el correo y la confirmación de contraseña.');
        return;
      }
    }
    setLocalMsg('Conectando al servidor…');
    const res = await onSubmit({
      action: mode,
      name: n,
      password: pass,
      email: email.trim(),
      ...(showFounder ? { founderCode } : {}),
    });
    setPass('');
    setConfirmPass('');
    setFounderCode('');
    if (res.registered) {
      setEmail('');
      onModeChange('login');
      setLocalMsg('Cuenta creada correctamente. Ahora inicia sesión.');
    } else if (res.ok) {
      setLocalMsg('');
    } else {
      setLocalMsg('');
    }
  };

  return (
    <div id="originGate53" className="originGate53">
      <section>
        <h2>EVOLUTION · SBN 2027</h2>
        <p>
          {isReg
            ? 'Crea tu cuenta para guardar tu progreso.'
            : 'Accede a tu cuenta o juega como invitado.'}
        </p>
        <div className="accessTabs55">
          <button
            type="button"
            aria-pressed={!isReg}
            onClick={() => {
              if (busy) return;
              setLocalMsg('');
              setPass('');
              setConfirmPass('');
              setFounderCode('');
              onModeChange('login');
            }}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            aria-pressed={isReg}
            onClick={() => {
              if (busy) return;
              setLocalMsg('');
              setPass('');
              setConfirmPass('');
              setFounderCode('');
              onModeChange('register');
            }}
          >
            Crear cuenta
          </button>
        </div>
        <form className="originForm53" onSubmit={handleSubmit}>
          <input
            placeholder="Usuario permanente"
            autoCapitalize="none"
            autoComplete="username"
            spellCheck={false}
            aria-label="Usuario"
            maxLength={isReg ? 12 : 20}
            value={name}
            onChange={(e) => {
              const v = e.target.value;
              setName(isReg && v.length > 12 && v.trim().toLowerCase() !== 'sabino~gian' ? v.slice(0, 12) : v);
            }}
          />
          {isReg && (
            <input
              type="email"
              placeholder="Correo electrónico"
              maxLength={254}
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
          {isReg && (
            <small className="nameCount55">{name.length} / 12 caracteres</small>
          )}
          <input
            type="password"
            placeholder="Contraseña"
            autoComplete={isReg ? 'new-password' : 'current-password'}
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />
          {isReg && (
            <input
              type="password"
              placeholder="Confirmar contraseña"
              autoComplete="new-password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
            />
          )}
          {showFounder && (
            <input
              type="password"
              placeholder="Código privado de fundador"
              autoComplete="off"
              value={founderCode}
              onChange={(e) => setFounderCode(e.target.value)}
            />
          )}
          <button type="submit" disabled={busy}>
            {isReg ? 'Crear mi cuenta' : 'Iniciar sesión'}
          </button>
        </form>
        <button
          type="button"
          onClick={() => {
            if (busy) {
              setLocalMsg('Espera a que termine la conexión o vuelve a abrir el juego sin conexión.');
              return;
            }
            onContinueGuest();
          }}
        >
          Continuar como invitado
        </button>
        <p role="status" aria-live="polite">
          {displayMsg}
        </p>
        <button type="button" onClick={onRecoverPassword}>
          Recuperar contraseña
        </button>
      </section>
    </div>
  );
};
