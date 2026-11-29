import React, { useEffect, useRef, useState } from 'react';
import { elements73, evo86Emotes, evo86FormDescs, evo86FormNames } from '../game/gameData';
import type {
  EliminationEvent53,
  Evo86State,
  GraphicsMode,
  Kings73State,
  LangCode,
} from '../game/types';
import { tr } from '../game/i18n';
import { NameLine } from './Badges';

export interface ControlLayout {
  stickX: number;
  stickY: number;
  boostX: number;
  boostY: number;
  powerX: number;
  powerY: number;
}

export interface DefeatInfo {
  title: string;
  stats: string;
  cause: string;
  hint: string;
  tournamentAward: string;
  canRevive: boolean;
  hasReplay: boolean;
  canWatchKiller: boolean;
  isOnlineLobby: boolean;
}

interface GamePlayOverlayProps {
  visible: boolean;
  lang: LangCode;
  watching: boolean;
  originClean: boolean;
  isOnline: boolean;
  graphics30: GraphicsMode;
  hudText: string;
  rankText: string;
  eventText: string;
  eventDanger: boolean;
  matchCountText: string;
  lootText: string;
  legendHudText: string;
  kings73: Kings73State | null;
  kingsHudText: string;
  element73: string;
  attackCooldown: number;
  rescueTargetName: string | null;
  evo86: Evo86State | null;
  pingText: string;
  pingLevel: 'good' | 'fair' | 'warm' | 'bad' | 'unknown';
  powerLabel: string | null;
  diagText: string;
  noticeText: string;
  newsToast: string;
  matchWarning: string;
  partyWarning: string;
  originBanner: { name: string; title: string; badge57?: 'F' | 'V' | null } | null;
  originKills: EliminationEvent53[];
  victoryBanner: string;
  cinema: { title: string; sub: string; danger: boolean; portraitBoss: boolean; active: boolean } | null;
  cinemaPortraitRef: React.RefObject<HTMLCanvasElement>;
  paused: boolean;
  photoMode: boolean;
  showLeaveConfirm: boolean;
  showControlEditor: boolean;
  controlLayout: ControlLayout;
  controlSize: number;
  controlOpacity: number;
  leftHanded: boolean;
  defeat: DefeatInfo | null;
  spectatorLabel: string | null;
  freeCamera: boolean;
  replayOpen: boolean;
  replayCanvasRef: React.RefObject<HTMLCanvasElement>;
  incomingInvite: { from: string; code: string } | null;
  voiceMicOn: boolean;
  voiceMuted: boolean;
  voiceStatus: string;
  stickRef: React.RefObject<HTMLDivElement>;
  boostRef: React.RefObject<HTMLDivElement>;
  onToggleFullRank: () => void;
  onSaveGame: () => void;
  onCycleGraphics: () => void;
  onEnterPhotoMode: () => void;
  onExitPhotoMode: () => void;
  onShareRoom: () => void;
  onOpenFriends: () => void;
  onRequestLeave: () => void;
  onStayInMatch: () => void;
  onConfirmQuit: () => void;
  onPause: () => void;
  onResume: () => void;
  onUsePower: () => void;
  onAttack73: () => void;
  onRescue80: () => void;
  onEvoTransform: (form: string) => void;
  onEvoEmote: (emote: string) => void;
  onToggleMic: () => void;
  onToggleVoiceMute: () => void;
  onReplayOpen: () => void;
  onReplayClose: () => void;
  onWatchAny: () => void;
  onWatchKiller: () => void;
  onRevive: () => void;
  onRematch: () => void;
  onDeathExit: () => void;
  onSpectatorNext: () => void;
  onSpectatorFreeCam: () => void;
  onSpectatorBack: () => void;
  onAcceptInvite: () => void;
  onDeclineInvite: () => void;
  onUpdateControlLayout: (next: ControlLayout) => void;
  onResetControlLayout: () => void;
  onCloseControlEditor: () => void;
}

export const GamePlayOverlay: React.FC<GamePlayOverlayProps> = ({
  visible,
  lang,
  watching,
  originClean,
  isOnline,
  graphics30,
  hudText,
  rankText,
  eventText,
  eventDanger,
  matchCountText,
  lootText,
  legendHudText,
  kings73,
  kingsHudText,
  element73,
  attackCooldown,
  rescueTargetName,
  evo86,
  pingText,
  pingLevel,
  powerLabel,
  diagText,
  noticeText,
  newsToast,
  matchWarning,
  partyWarning,
  originBanner,
  originKills,
  victoryBanner,
  cinema,
  cinemaPortraitRef,
  paused,
  photoMode,
  showLeaveConfirm,
  showControlEditor,
  controlLayout,
  controlSize,
  controlOpacity,
  leftHanded,
  defeat,
  spectatorLabel,
  freeCamera,
  replayOpen,
  replayCanvasRef,
  incomingInvite,
  voiceMicOn,
  voiceMuted,
  voiceStatus,
  stickRef,
  boostRef,
  onToggleFullRank,
  onSaveGame,
  onCycleGraphics,
  onEnterPhotoMode,
  onExitPhotoMode,
  onShareRoom,
  onOpenFriends,
  onRequestLeave,
  onStayInMatch,
  onConfirmQuit,
  onPause,
  onResume,
  onUsePower,
  onAttack73,
  onRescue80,
  onEvoTransform,
  onEvoEmote,
  onToggleMic,
  onToggleVoiceMute,
  onReplayOpen,
  onReplayClose,
  onWatchAny,
  onWatchKiller,
  onRevive,
  onRematch,
  onDeathExit,
  onSpectatorNext,
  onSpectatorFreeCam,
  onSpectatorBack,
  onAcceptInvite,
  onDeclineInvite,
  onUpdateControlLayout,
  onResetControlLayout,
  onCloseControlEditor,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [evoOpen, setEvoOpen] = useState(false);
  const [draftLayout, setDraftLayout] = useState<ControlLayout>(controlLayout);
  const dragTokenRef = useRef<'stick' | 'boost' | 'power' | null>(null);

  useEffect(() => {
    setDraftLayout(controlLayout);
  }, [controlLayout, showControlEditor]);

  if (!visible && !showControlEditor) return null;

  const isKings = !!kings73;
  const playClasses = [
    watching ? 'watching' : '',
    originClean ? 'originClean53' : '',
    isKings ? 'kingMode73' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const stickStyle: React.CSSProperties = leftHanded
    ? { right: `${controlLayout.stickX}px`, left: 'auto', bottom: `${controlLayout.stickY}px`, transform: `scale(${controlSize})`, opacity: controlOpacity }
    : { left: `${controlLayout.stickX}px`, right: 'auto', bottom: `${controlLayout.stickY}px`, transform: `scale(${controlSize})`, opacity: controlOpacity };

  const boostStyle: React.CSSProperties = leftHanded
    ? { left: `${controlLayout.boostX}px`, right: 'auto', bottom: `${controlLayout.boostY}px`, transform: `scale(${controlSize})`, opacity: controlOpacity }
    : { right: `${controlLayout.boostX}px`, left: 'auto', bottom: `${controlLayout.boostY}px`, transform: `scale(${controlSize})`, opacity: controlOpacity };

  const powerStyle: React.CSSProperties = leftHanded
    ? { left: `${controlLayout.powerX}px`, right: 'auto', bottom: `${controlLayout.powerY}px`, opacity: controlOpacity }
    : { right: `${controlLayout.powerX}px`, left: 'auto', bottom: `${controlLayout.powerY}px`, opacity: controlOpacity };

  const handleEditPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const token = dragTokenRef.current;
    if (!token) return;
    const w = window.innerWidth || 800;
    const h = window.innerHeight || 600;
    const bottom = Math.max(12, Math.min(h - 90, h - e.clientY - 38));
    if (token === 'stick') {
      const side = leftHanded ? w - e.clientX - 49 : e.clientX - 49;
      setDraftLayout((prev) => ({
        ...prev,
        stickX: Math.max(12, Math.min(w - 110, Math.round(side))),
        stickY: Math.round(bottom),
      }));
    } else if (token === 'boost') {
      const side = leftHanded ? e.clientX - 41 : w - e.clientX - 41;
      setDraftLayout((prev) => ({
        ...prev,
        boostX: Math.max(12, Math.min(w - 100, Math.round(side))),
        boostY: Math.round(bottom),
      }));
    } else if (token === 'power') {
      const side = leftHanded ? e.clientX - 35 : w - e.clientX - 35;
      setDraftLayout((prev) => ({
        ...prev,
        powerX: Math.max(12, Math.min(w - 90, Math.round(side))),
        powerY: Math.round(bottom),
      }));
    }
  };

  return (
    <>
      {visible && (
        <div id="play" className={playClasses || undefined}>
          {!photoMode && (
            <>
              <div className="hud87">
                <div className="hud87col">
                  <div id="hud">{hudText}</div>
                  <div className="hud87row">
                    <button
                      type="button"
                      className="matchMenu54"
                      onClick={() => setDrawerOpen((v) => !v)}
                    >
                      MENÚ
                    </button>
                    {drawerOpen && (
                      <div className="matchDrawer54">
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerOpen(false);
                            onSaveGame();
                          }}
                        >
                          {tr('Guardar partida', lang)}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerOpen(false);
                            onCycleGraphics();
                          }}
                        >
                          Gráfica: {graphics30.toUpperCase()}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerOpen(false);
                            onEnterPhotoMode();
                          }}
                        >
                          {tr('Modo fotografía', lang)}
                        </button>
                        {isOnline && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setDrawerOpen(false);
                                onShareRoom();
                              }}
                            >
                              Compartir sala
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDrawerOpen(false);
                                onOpenFriends();
                              }}
                            >
                              Invitar amigo
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerOpen(false);
                            onRequestLeave();
                          }}
                        >
                          {tr('Menú principal', lang)}
                        </button>
                      </div>
                    )}
                    {matchCountText && <div className="matchCount56">{matchCountText}</div>}
                  </div>
                  {lootText && <div id="loot43">{lootText}</div>}
                </div>

                <div className="hud87col hud87center">
                  <div id="event" className={eventDanger ? 'danger' : undefined}>
                    {eventText}
                  </div>

                  {evo86 && !watching && (
                    <div id="evo86">
                      <button type="button" onClick={() => setEvoOpen((v) => !v)}>
                        ADN {evo86.points} · Mat {evo86.materials}
                        {evo86.form ? ` · ${evo86FormNames[evo86.form] || evo86.form}` : ''}
                      </button>
                      {evoOpen && (
                        <div>
                          <strong>EVOLUCIÓN ACTIVA</strong>
                          <p>
                            Puntos ADN: {evo86.points} · Materiales: {evo86.materials} · Fruta:{' '}
                            {evo86.fruit}
                          </p>
                          {evo86.form && evo86.remaining > 0 && (
                            <small>
                              Forma activa: {evo86FormNames[evo86.form] || evo86.form} (
                              {evo86.remaining}s)
                            </small>
                          )}
                          <div>
                            {Object.keys(evo86FormNames).map((formKey) => (
                              <button
                                key={formKey}
                                type="button"
                                onClick={() => {
                                  onEvoTransform(formKey);
                                  setEvoOpen(false);
                                }}
                              >
                                {evo86FormNames[formKey]} ({evo86FormDescs[formKey]})
                              </button>
                            ))}
                          </div>
                          <div>
                            {Object.entries(evo86Emotes).map(([k, icon]) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => {
                                  onEvoEmote(k);
                                  setEvoOpen(false);
                                }}
                              >
                                {icon}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {kingsHudText && (
                    <div id="kingsHud73" className="kingsHud73">
                      {kingsHudText}
                    </div>
                  )}

                  {pingText && (
                    <div className="ping60" data-level87={pingLevel}>
                      {pingText}
                    </div>
                  )}
                </div>

                <div className="hud87col hud87right">
                  <div className="hud87row">
                    {!watching && (
                      <button id="pauseBtn" type="button" onClick={onPause}>
                        {tr('PAUSA', lang)}
                      </button>
                    )}
                  </div>
                  <div
                    id="rank"
                    onClick={onToggleFullRank}
                    style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                    title="Toca para expandir clasificación"
                  >
                    {rankText}
                  </div>
                </div>
              </div>

              {legendHudText && <div id="legendHud">{legendHudText}</div>}

              {isKings && !watching && (
                <button
                  type="button"
                  className="attack73"
                  disabled={attackCooldown > 0}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onAttack73();
                  }}
                >
                  {elements73[element73]?.split(' · ')[0] || 'Ataque'}
                  {attackCooldown > 0 ? ` (${attackCooldown}s)` : ''}
                </button>
              )}

              {rescueTargetName && !watching && (
                <button
                  type="button"
                  className="rescue80"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onRescue80();
                  }}
                >
                  Rescatar a {rescueTargetName}
                </button>
              )}

              {isOnline && (
                <div id="voiceBar52">
                  <button
                    type="button"
                    aria-pressed={voiceMicOn}
                    title="Micrófono de equipo"
                    onClick={onToggleMic}
                  >
                    {voiceMicOn ? '🎙' : '🎤'}
                  </button>
                  <button
                    type="button"
                    aria-pressed={!voiceMuted}
                    title="Audio de voz"
                    onClick={onToggleVoiceMute}
                  >
                    {voiceMuted ? '🔇' : '🔊'}
                  </button>
                  {voiceStatus && <small>{voiceStatus}</small>}
                </div>
              )}

              <div id="stick" ref={stickRef} style={stickStyle}>
                <div id="knob" />
              </div>

              <div id="boost" ref={boostRef} style={boostStyle}>
                TURBO
              </div>

              {powerLabel && !isKings && !watching && (
                <button
                  id="powerBtn"
                  type="button"
                  style={powerStyle}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onUsePower();
                  }}
                >
                  {powerLabel}
                </button>
              )}

              {diagText && <div id="diag38">{diagText}</div>}
              {noticeText && <div id="notice23">{noticeText}</div>}
              {newsToast && <div className="newsToast60">{newsToast}</div>}
              {matchWarning && <div className="matchWarning54">{matchWarning}</div>}
              {partyWarning && <div className="partyWarning74">{partyWarning}</div>}

              {originBanner && (
                <div className="originBanner53 arrival56">
                  <strong>{originBanner.title}</strong>
                  <span>
                    <NameLine name={originBanner.name} role={originBanner.badge57} />
                  </span>
                </div>
              )}

              {!!originKills.length && (
                <div className="originFeed53">
                  {originKills.map((ev, idx) => (
                    <div
                      key={`${ev.killer}-${ev.victim}-${idx}`}
                      className={`originKill53${ev.gold || ev.victimGold ? ' originSpecial53' : ''}`}
                    >
                      <NameLine name={ev.killer} role={ev.killerBadge57} /> {' → '}
                      <NameLine name={ev.victim} role={ev.victimBadge57} />
                    </div>
                  ))}
                </div>
              )}

              {victoryBanner && <div className="uVictory70">{victoryBanner}</div>}
            </>
          )}

          {photoMode && (
            <button id="photo24Exit" type="button" onClick={onExitPhotoMode}>
              {tr('SALIR DE FOTO', lang)}
            </button>
          )}

          {cinema && (
            <div
              id="cinematic32"
              className={cinema.active ? 'running32' : undefined}
              data-kind={cinema.danger ? 'danger' : undefined}
            >
              <canvas
                id="cinemaPortrait33"
                ref={cinemaPortraitRef}
                width={240}
                height={240}
                hidden={!cinema.portraitBoss}
              />
              <strong>{cinema.title}</strong>
              <span>{cinema.sub}</span>
            </div>
          )}

          {defeat && !spectatorLabel && !replayOpen && (
            <div id="defeat">
              <section>
                <h2 id="deathTitle">{defeat.title || tr('HAS CAÍDO', lang)}</h2>
                <p id="deathStats">{defeat.stats}</p>
                <p id="deathCause">{defeat.cause}</p>
                {defeat.hint && <p id="deathHint">{defeat.hint}</p>}
                {defeat.tournamentAward && (
                  <p id="tournamentAward50">{defeat.tournamentAward}</p>
                )}
                <div className="premiumTabs51" style={{ justifyContent: 'center' }}>
                  {defeat.canRevive && (
                    <button id="revive" type="button" onClick={onRevive}>
                      {tr('RESUCITAR', lang)}
                    </button>
                  )}
                  {defeat.isOnlineLobby && (
                    <button id="rematch42" type="button" onClick={onRematch}>
                      Revancha en sala
                    </button>
                  )}
                  {defeat.hasReplay && (
                    <button id="replayBtn" type="button" onClick={onReplayOpen}>
                      {tr('REPETICIÓN', lang)}
                    </button>
                  )}
                  {defeat.canWatchKiller && (
                    <button id="watchKiller" type="button" onClick={onWatchKiller}>
                      {tr('VER A QUIEN ME ELIMINÓ', lang)}
                    </button>
                  )}
                  <button id="watchAny" type="button" onClick={onWatchAny}>
                    {tr('VER ARENA', lang)}
                  </button>
                  <button id="deathExit" type="button" onClick={onDeathExit}>
                    {tr('MENÚ PRINCIPAL', lang)}
                  </button>
                </div>
              </section>
            </div>
          )}

          {spectatorLabel && (
            <div id="spectator">
              <span id="spectatorLabel">
                {tr('ESPECTADOR', lang)}: {spectatorLabel}
              </span>
              <button type="button" onClick={onSpectatorNext}>
                {tr('SIGUIENTE', lang)}
              </button>
              <button type="button" onClick={onSpectatorFreeCam}>
                {freeCamera ? 'Seguir jugador' : tr('CÁMARA LIBRE', lang)}
              </button>
              <button type="button" onClick={onSpectatorBack}>
                {tr('VOLVER A OPCIONES', lang)}
              </button>
            </div>
          )}

          {paused && (
            <div id="pauseBox">
              <section>
                <h2>{tr('PAUSA', lang)}</h2>
                <div className="premiumTabs51" style={{ justifyContent: 'center' }}>
                  <button type="button" onClick={onResume}>
                    {tr('Continuar', lang)}
                  </button>
                  <button type="button" onClick={onSaveGame}>
                    {tr('Guardar partida', lang)}
                  </button>
                  <button type="button" onClick={onEnterPhotoMode}>
                    {tr('Modo fotografía', lang)}
                  </button>
                  <button type="button" onClick={onRequestLeave}>
                    {tr('Menú principal', lang)}
                  </button>
                </div>
              </section>
            </div>
          )}

          {replayOpen && (
            <div id="replayBox">
              <section>
                <h2>{tr('ÚLTIMOS SEGUNDOS', lang)}</h2>
                <canvas id="replayCanvas" ref={replayCanvasRef} width={460} height={180} />
                <button type="button" onClick={onReplayClose} style={{ marginTop: 10 }}>
                  {tr('Volver', lang)}
                </button>
              </section>
            </div>
          )}

          {incomingInvite && (
            <div id="inviteBox">
              <section>
                <h2>INVITACIÓN DE SALA</h2>
                <p>
                  <strong>{incomingInvite.from}</strong> te invitó a la sala {incomingInvite.code}.
                </p>
                <div className="premiumTabs51" style={{ justifyContent: 'center' }}>
                  <button type="button" onClick={onAcceptInvite}>
                    Unirse
                  </button>
                  <button type="button" onClick={onDeclineInvite}>
                    Rechazar
                  </button>
                </div>
              </section>
            </div>
          )}

          {showLeaveConfirm && (
            <div id="leave87">
              <section>
                <small>EVOLUTION SBN 2027</small>
                <h2>¿Salir de la partida?</h2>
                <p>Si sales ahora perderás el avance actual de esta ronda.</p>
                <div className="leaveActions87">
                  <button id="stay87" type="button" onClick={onStayInMatch}>
                    Seguir jugando
                  </button>
                  <button id="quit87" type="button" onClick={onConfirmQuit}>
                    {tr('Menú principal', lang)}
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>
      )}

      {showControlEditor && (
        <div
          id="editBox23"
          onPointerMove={handleEditPointerMove}
          onPointerUp={() => {
            dragTokenRef.current = null;
          }}
        >
          <div id="editHelp23">
            Arrastra Dirección, Turbo y Poder a tu posición favorita.
            <div style={{ marginTop: 8 }}>
              <button
                type="button"
                onClick={() => {
                  onUpdateControlLayout(draftLayout);
                  onCloseControlEditor();
                }}
              >
                {tr('Guardar', lang)}
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetControlLayout();
                }}
              >
                {tr('Restablecer', lang)}
              </button>
              <button type="button" onClick={onCloseControlEditor}>
                Cancelar
              </button>
            </div>
          </div>

          <div
            className="editToken23"
            style={{
              left: leftHanded ? window.innerWidth - draftLayout.stickX - 49 : draftLayout.stickX + 49,
              bottom: draftLayout.stickY + 11,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              dragTokenRef.current = 'stick';
            }}
          >
            {tr('DIRECCIÓN', lang)}
          </div>
          <div
            className="editToken23"
            style={{
              left: leftHanded ? draftLayout.boostX + 41 : window.innerWidth - draftLayout.boostX - 41,
              bottom: draftLayout.boostY + 3,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              dragTokenRef.current = 'boost';
            }}
          >
            TURBO
          </div>
          <div
            className="editToken23"
            style={{
              left: leftHanded ? draftLayout.powerX + 35 : window.innerWidth - draftLayout.powerX - 35,
              bottom: draftLayout.powerY - 3,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              dragTokenRef.current = 'power';
            }}
          >
            {tr('PODER', lang)}
          </div>
        </div>
      )}
    </>
  );
};
