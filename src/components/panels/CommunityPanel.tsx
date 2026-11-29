import React, { useEffect, useState } from 'react';
import { NameLine } from '../Badges';

interface CommunityPanelProps {
  accountToken: string;
  onCloudAction: (action: string, data?: Record<string, any>) => Promise<any>;
  onCloudRequest: <T = any>(action: string, data?: Record<string, any>) => Promise<T>;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const CommunityPanel: React.FC<CommunityPanelProps> = ({
  accountToken,
  onCloudAction,
  onCloudRequest,
  onOpenAuth,
}) => {
  const [targetName, setTargetName] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [emailVal, setEmailVal] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [resetName, setResetName] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetPass, setResetPass] = useState('');
  const [status, setStatus] = useState('');
  const [confirmGift, setConfirmGift] = useState(false);
  const [socialData, setSocialData] = useState<{
    requests: { from: string; badge57?: 'F' | 'V' | null }[];
    blocked: string[];
  }>({ requests: [], blocked: [] });

  const loadSocial = async () => {
    if (!accountToken) return;
    try {
      const res = await onCloudRequest<any>('social52', { token: accountToken });
      setSocialData({
        requests: res?.requests || [],
        blocked: res?.blocked || [],
      });
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSocial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountToken]);

  return (
    <div id="community52">
      <h2>COMUNIDAD Y SEGURIDAD</h2>
      {status && <p className="premiumNotice51">{status}</p>}

      {accountToken ? (
        <>
          <div className="forbidden80">
            <h3>Acciones de jugador</h3>
            <input
              placeholder="Nombre o ID del jugador"
              value={targetName}
              onChange={(e) => setTargetName(e.target.value)}
            />
            <div className="premiumTabs51">
              <button
                type="button"
                onClick={async () => {
                  if (!targetName.trim()) return;
                  try {
                    const res = await onCloudAction('request52', { to: targetName.trim() });
                    setStatus(res?.message || 'Solicitud enviada.');
                    loadSocial();
                  } catch (e) {
                    setStatus(e instanceof Error ? e.message : 'Error');
                  }
                }}
              >
                Enviar solicitud
              </button>
              {confirmGift ? (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      setConfirmGift(false);
                      try {
                        const res = await onCloudAction('gift52', { to: targetName.trim(), coins: 25 });
                        setStatus(res?.message || 'Regalo de 25 monedas enviado.');
                      } catch (e) {
                        setStatus(e instanceof Error ? e.message : 'Error');
                      }
                    }}
                  >
                    Confirmar 25 monedas
                  </button>
                  <button type="button" onClick={() => setConfirmGift(false)}>
                    Cancelar
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={!targetName.trim()}
                  onClick={() => setConfirmGift(true)}
                >
                  Regalar 25 monedas
                </button>
              )}
              <button
                type="button"
                onClick={async () => {
                  if (!targetName.trim()) return;
                  try {
                    const res = await onCloudAction('block52', { target: targetName.trim() });
                    setStatus(res?.message || 'Jugador bloqueado.');
                    loadSocial();
                  } catch (e) {
                    setStatus(e instanceof Error ? e.message : 'Error');
                  }
                }}
              >
                Bloquear
              </button>
            </div>
            <input
              placeholder="Motivo del reporte (si corresponde)"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
            />
            <button
              type="button"
              onClick={async () => {
                if (!targetName.trim() || !reportReason.trim()) {
                  setStatus('Especifica jugador y motivo del reporte.');
                  return;
                }
                try {
                  const res = await onCloudAction('report52', {
                    target: targetName.trim(),
                    reason: reportReason.trim(),
                  });
                  setReportReason('');
                  setStatus(res?.message || 'Reporte enviado.');
                } catch (e) {
                  setStatus(e instanceof Error ? e.message : 'Error');
                }
              }}
            >
              Reportar conducta
            </button>
          </div>

          <div className="forbidden80">
            <h3>Solicitudes recibidas ({socialData.requests.length})</h3>
            {socialData.requests.length ? (
              socialData.requests.map((r) => (
                <div key={r.from} className="friendsRow82">
                  <NameLine name={r.from} role={r.badge57} />
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await onCloudAction('friendAdd', { friend: r.from });
                        setStatus(`${r.from} aceptado.`);
                        loadSocial();
                      } catch (e) {
                        setStatus(e instanceof Error ? e.message : 'Error');
                      }
                    }}
                  >
                    Aceptar
                  </button>
                </div>
              ))
            ) : (
              <p>No tienes solicitudes pendientes.</p>
            )}

            <h3>Bloqueados ({socialData.blocked.length})</h3>
            {socialData.blocked.length ? (
              socialData.blocked.map((b) => (
                <div key={b} className="friendsRow82">
                  <span>{b}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await onCloudAction('unblock52', { target: b });
                        setStatus(`${b} desbloqueado.`);
                        loadSocial();
                      } catch (e) {
                        setStatus(e instanceof Error ? e.message : 'Error');
                      }
                    }}
                  >
                    Desbloquear
                  </button>
                </div>
              ))
            ) : (
              <p>Lista vacía.</p>
            )}
          </div>

          <div className="forbidden80">
            <h3>Verificar correo de cuenta</h3>
            <input
              type="email"
              placeholder="Tu correo electrónico"
              value={emailVal}
              onChange={(e) => setEmailVal(e.target.value)}
            />
            <button
              type="button"
              onClick={async () => {
                if (!emailVal.trim()) return;
                try {
                  const res = await onCloudAction('verifySend52', { email: emailVal.trim() });
                  setStatus(res?.message || 'Código enviado al correo.');
                } catch (e) {
                  setStatus(e instanceof Error ? e.message : 'Error');
                }
              }}
            >
              Enviar código de verificación
            </button>
            <input
              placeholder="Código recibido"
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
            />
            <button
              type="button"
              onClick={async () => {
                if (!verifyCode.trim()) return;
                try {
                  const res = await onCloudAction('verify52', { code: verifyCode.trim() });
                  setStatus(res?.message || 'Correo verificado.');
                } catch (e) {
                  setStatus(e instanceof Error ? e.message : 'Código incorrecto');
                }
              }}
            >
              Confirmar código
            </button>
          </div>
        </>
      ) : (
        <div className="forbidden80">
          <p>Inicia sesión para gestionar solicitudes, bloqueos y verificación.</p>
          <button type="button" onClick={() => onOpenAuth('login')}>
            Iniciar sesión
          </button>
        </div>
      )}

      <div className="forbidden80">
        <h3>Recuperar contraseña</h3>
        <input
          placeholder="Nombre de cuenta o correo"
          value={resetName}
          onChange={(e) => setResetName(e.target.value)}
        />
        <button
          type="button"
          onClick={async () => {
            if (!resetName.trim()) return;
            try {
              const res = await onCloudRequest<any>('resetSend52', { name: resetName.trim() });
              setStatus(res?.message || 'Si existe correo verificado, se envió el código.');
            } catch (e) {
              setStatus(e instanceof Error ? e.message : 'Error');
            }
          }}
        >
          Solicitar código de recuperación
        </button>
        <input
          placeholder="Código de recuperación"
          value={resetCode}
          onChange={(e) => setResetCode(e.target.value)}
        />
        <input
          type="password"
          placeholder="Nueva contraseña"
          value={resetPass}
          onChange={(e) => setResetPass(e.target.value)}
        />
        <button
          type="button"
          onClick={async () => {
            if (!resetName.trim() || !resetCode.trim() || !resetPass) return;
            try {
              const res = await onCloudRequest<any>('reset52', {
                name: resetName.trim(),
                code: resetCode.trim(),
                pass: resetPass,
              });
              setStatus(res?.message || 'Contraseña restablecida.');
            } catch (e) {
              setStatus(e instanceof Error ? e.message : 'Error');
            }
          }}
        >
          Cambiar contraseña
        </button>
      </div>
    </div>
  );
};
