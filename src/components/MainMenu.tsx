import React, { useMemo } from 'react';
import { arenaOptions, modeDescriptions, modeNames } from '../game/gameData';
import { tr } from '../game/i18n';
import type { Renderer3D } from '../game/render3d';
import type {
  ActivePanel,
  Appearance25,
  BossAudioType,
  CloudProfile,
  CloudSubTab,
  DomPrefs,
  LangCode,
  LegendData,
  LegendTab,
  LocalProfile,
  Progress23,
} from '../game/types';
import { NameLine, PremiumIcon, roleOf } from './Badges';
import { CloudPanel } from './panels/CloudPanel';
import { CommunityPanel } from './panels/CommunityPanel';
import { FruitBookPanel } from './panels/FruitBookPanel';
import { LegendsPanel } from './panels/LegendsPanel';
import { MapsPanel } from './panels/MapsPanel';
import { ModesPanel } from './panels/ModesPanel';
import { OnlinePanel } from './panels/OnlinePanel';
import { ProfilePanel } from './panels/ProfilePanel';
import { RecordsPanel } from './panels/RecordsPanel';
import { SettingsPanel, type SettingsState } from './panels/SettingsPanel';
import { SkinsPanel } from './panels/SkinsPanel';
import { UniversePanel } from './panels/UniversePanel';

interface MainMenuProps {
  visible: boolean;
  lang: LangCode;
  nick: string;
  onNickChange: (v: string) => void;
  activePanel: ActivePanel;
  onSetPanel: (p: ActivePanel) => void;
  cloudSubTab: CloudSubTab;
  onSetCloudSubTab: (t: CloudSubTab) => void;
  legendTab: LegendTab;
  onSetLegendTab: (t: LegendTab) => void;
  mode: string;
  onSelectMode: (m: string) => void;
  arena: string;
  onSelectArena: (a: string) => void;
  skin: string;
  onSelectSkin: (s: string) => void;
  statusText: string;
  resultText: string;
  onlineStatus: string;
  connecting: boolean;
  roomCode: string;
  onRoomCodeChange: (c: string) => void;
  serverUrl: string;
  onServerUrlChange: (s: string) => void;
  officialServer: boolean;
  savedFriends: string[];
  onRemoveSavedFriend: (n: string) => void;
  accountToken: string;
  cloudProfile: CloudProfile | null;
  profile: LocalProfile;
  bestMass: number;
  legend: LegendData;
  progress23: Progress23;
  domPrefs: DomPrefs;
  appearance25: Appearance25;
  equippedMutation: string | null;
  onSelectMutation: (k: string | null) => void;
  role80: string;
  onRole80Change: (r: string) => void;
  nightmare80: boolean;
  onNightmare80Change: (n: boolean) => void;
  party74: number;
  onParty74Change: (p: number) => void;
  element73: string;
  onElement73Change: (el: string) => void;
  settings: SettingsState;
  onUpdateSettings: (patch: Partial<SettingsState>) => void;
  render30: Renderer3D;
  hasSavedMatch: boolean;
  onPlaySolo: () => void;
  onQuickMode: (mode: 'duos' | 'infection' | 'titan') => void;
  onPublicRoom: () => void;
  onCreateRoom: () => void;
  onCreateTournament: () => void;
  onJoinRoom: () => void;
  onCancelConnect: () => void;
  onOpenFriendsOverlay: () => void;
  onOpenAuthModal: (mode: 'login' | 'register') => void;
  onLoginSuccess: (token: string, p: CloudProfile) => void;
  onLogout: () => void;
  onUpdateCloudProfile: (p: CloudProfile) => void;
  onCloudAction: (action: string, data?: Record<string, any>) => Promise<any>;
  onCloudRequest: <T = any>(action: string, data?: Record<string, any>) => Promise<T>;
  onAcceptInvite: (code: string) => void;
  onBuyOrEquipShopSkin: (color: string, price: number, name: string) => void;
  onClaimDailyMission: (key: string, reward: number) => void;
  onStartChapter: (index: number) => void;
  onResumeSavedMatch: () => void;
  onPlayBossRoar: (type: BossAudioType) => void;
  onStartPractice: () => void;
  onUpdateDomPrefs: (patch: Partial<DomPrefs>) => void;
  onUpdateAppearance25: (patch: Partial<Appearance25>) => void;
  onStartCustomMatch: () => void;
  onOpenControlEditor: () => void;
  onExportBackup: () => string;
  onImportBackup: (json: string) => boolean;
}

const PANEL_TITLES: Record<Exclude<ActivePanel, null>, string> = {
  online: 'MULTIJUGADOR',
  skins: 'COLECCIÓN DE PIELES',
  maps: 'ELIGE TU ARENA',
  records: 'TUS RÉCORDS LOCALES',
  settings: 'AJUSTES',
  modes: 'MODOS DE JUEGO',
  profile: 'PERFIL',
  fruitbook: 'COLECCIÓN · 64 FRUTAS',
  legendPanel: 'EVOLUTION LEGENDS',
  cloudPanel51: 'CUENTA ONLINE',
  community52: 'COMUNIDAD Y SEGURIDAD',
  universe70: 'UNIVERSO EVOLUTION',
};

export const MainMenu: React.FC<MainMenuProps> = (props) => {
  const {
    visible,
    lang,
    nick,
    onNickChange,
    activePanel,
    onSetPanel,
    cloudSubTab,
    onSetCloudSubTab,
    legendTab,
    onSetLegendTab,
    mode,
    arena,
    skin,
    statusText,
    resultText,
    accountToken,
    cloudProfile,
    profile,
    bestMass,
    legend,
    progress23,
    domPrefs,
    appearance25,
    equippedMutation,
    settings,
    render30,
  } = props;

  const selectedColor = useMemo(() => {
    if (domPrefs.customColor) return domPrefs.customColor;
    if (progress23.equipped && /^#/.test(progress23.equipped)) return progress23.equipped;
    if (skin !== 'auto') return skin;
    return '#43ffd1';
  }, [domPrefs.customColor, progress23.equipped, skin]);

  if (!visible) return null;

  const heroName = cloudProfile?.display53 || cloudProfile?.name || nick || 'Jugador';
  const heroRole = roleOf(cloudProfile);
  const heroLevel = cloudProfile?.level60 ?? Math.min(100, Math.floor((profile.xp || 0) / 100) + 1);
  const arenaLabel = arenaOptions.find((a) => a.value === arena)?.label || arena;
  const bgCosmetic = cloudProfile?.equipped70?.bg;
  const bgClass = bgCosmetic === 'bg-throne' ? ' uThrone70' : bgCosmetic === 'bg-void' ? ' uVoid70' : '';

  return (
    <div id="menu" className={bgClass.trim() || undefined}>
      <div className="heroTag">
        <small>{tr('TU EVOLUCIÓN', lang)}</small>
        <strong id="heroName">
          <NameLine name={heroName} role={heroRole} />{' '}
          <span className="heroLevel60">Nv. {heroLevel}</span>
        </strong>
      </div>

      <section>
        <small>{tr('ARENA MULTIJUGADOR · TEMPORADA 01', lang)}</small>
        <h1>
          EVOLUTION <span>SBN</span> 2027
        </h1>
        <p>{tr('Crece. Evoluciona. Sobrevive al rey.', lang)}</p>

        <div className="premiumHero51">
          <span>
            {accountToken && cloudProfile ? (
              <>
                <NameLine name={cloudProfile.display53 || cloudProfile.name} role={heroRole} /> ·{' '}
                {cloudProfile.coins} monedas
              </>
            ) : (
              `Invitado · ${legend.coins} monedas locales`
            )}
          </span>
          <button
            type="button"
            onClick={() => (accountToken ? onSetPanel('profile') : props.onOpenAuthModal('login'))}
          >
            {accountToken ? tr('PERFIL', lang) : tr('Iniciar sesión', lang)}
          </button>
        </div>

        <input
          id="nick"
          maxLength={16}
          placeholder="Tu nombre"
          value={nick}
          onChange={(e) => onNickChange(e.target.value)}
        />

        <div id="homeActions">
          <button id="onlineOpen" type="button" onClick={() => onSetPanel('online')}>
            {tr('JUGAR ONLINE', lang)}
          </button>
          <button id="solo" type="button" onClick={props.onPlaySolo}>
            {tr('ENTRENAMIENTO', lang)}
          </button>
        </div>

        <div id="premiumQuick51">
          <button type="button" onClick={() => props.onQuickMode('duos')}>
            Dúos 2v2
          </button>
          <button type="button" onClick={() => props.onQuickMode('infection')}>
            Infección
          </button>
          <button type="button" onClick={() => props.onQuickMode('titan')}>
            Titán
          </button>
          <button type="button" onClick={() => onSetPanel('modes')}>
            Expedición ({props.party74 === 1 ? '1J' : props.party74 === 2 ? '2J' : '4J'})
          </button>
          <button type="button" onClick={props.onOpenFriendsOverlay}>
            Amigos
          </button>
        </div>

        <div className="premiumMode51">
          Modo: <strong>{modeNames[mode] || mode}</strong> · Arena: <strong>{arenaLabel}</strong> ·{' '}
          {modeDescriptions[mode] || ''}
        </div>

        {statusText && <p id="status">{statusText}</p>}
        {resultText && <p id="result">{resultText}</p>}
      </section>

      <div id="pane" hidden={!activePanel}>
        {activePanel && (
          <>
            <div className="premiumHeader51">
              <button type="button" onClick={() => onSetPanel(null)}>
                <PremiumIcon name="back" />
                {tr('Volver', lang)}
              </button>
              <strong>{tr(PANEL_TITLES[activePanel], lang)}</strong>
              <button type="button" onClick={() => onSetPanel('online')}>
                Online
              </button>
            </div>

            {activePanel === 'online' && (
              <OnlinePanel
                role80={props.role80}
                nightmare80={props.nightmare80}
                party74={props.party74}
                onlineStatus={props.onlineStatus}
                connecting={props.connecting}
                roomCode={props.roomCode}
                serverUrl={props.serverUrl}
                officialServer={props.officialServer}
                savedFriends={props.savedFriends}
                onRole80Change={props.onRole80Change}
                onNightmare80Change={props.onNightmare80Change}
                onParty74Change={props.onParty74Change}
                onRoomCodeChange={props.onRoomCodeChange}
                onServerUrlChange={props.onServerUrlChange}
                onPublicRoom={props.onPublicRoom}
                onCreateRoom={props.onCreateRoom}
                onCreateTournament={props.onCreateTournament}
                onJoinRoom={props.onJoinRoom}
                onCancelConnect={props.onCancelConnect}
                onOpenFriendsOverlay={props.onOpenFriendsOverlay}
                onRemoveSavedFriend={props.onRemoveSavedFriend}
              />
            )}

            {activePanel === 'skins' && (
              <SkinsPanel
                skin={skin}
                goldUnlocked={bestMass >= 80}
                ownedColors={legend.owned}
                customColor={domPrefs.customColor}
                selectedColor={selectedColor}
                quality={settings.quality}
                graphics30={settings.graphics30}
                battery23={settings.batterySaver}
                appearance25={appearance25}
                render30={render30}
                onSelectSkin={props.onSelectSkin}
                onOpenLab={() => {
                  onSetLegendTab('lab');
                  onSetPanel('legendPanel');
                }}
                onOpenDom={() => {
                  onSetLegendTab('dom');
                  onSetPanel('legendPanel');
                }}
              />
            )}

            {activePanel === 'maps' && (
              <MapsPanel arena={arena} onSelectArena={props.onSelectArena} />
            )}

            {activePanel === 'modes' && (
              <ModesPanel
                party74={props.party74}
                equippedMutation={equippedMutation}
                element73={props.element73}
                cloudProfile={cloudProfile}
                onParty74Change={props.onParty74Change}
                onSelectMutation={props.onSelectMutation}
                onElement73Change={props.onElement73Change}
                onCloudAction={props.onCloudAction}
                onCloudRequest={props.onCloudRequest}
                onUpdateCloudProfile={props.onUpdateCloudProfile}
              />
            )}

            {activePanel === 'fruitbook' && (
              <FruitBookPanel discoveredFruits={progress23.fruits} />
            )}

            {activePanel === 'records' && (
              <RecordsPanel bestMass={bestMass} profile={profile} />
            )}

            {activePanel === 'legendPanel' && (
              <LegendsPanel
                tab={legendTab}
                onTabChange={onSetLegendTab}
                legend={legend}
                progress23={progress23}
                profile={profile}
                domPrefs={domPrefs}
                appearance25={appearance25}
                equippedMutation={equippedMutation}
                selectedColor={selectedColor}
                render30={render30}
                hasSavedMatch={props.hasSavedMatch}
                onBuyOrEquipShopSkin={props.onBuyOrEquipShopSkin}
                onClaimDailyMission={props.onClaimDailyMission}
                onStartChapter={props.onStartChapter}
                onResumeSavedMatch={props.onResumeSavedMatch}
                onSelectMutation={(k) => props.onSelectMutation(k)}
                onPlayBossRoar={props.onPlayBossRoar}
                onStartPractice={props.onStartPractice}
                onUpdateDomPrefs={props.onUpdateDomPrefs}
                onUpdateAppearance25={props.onUpdateAppearance25}
                onStartCustomMatch={props.onStartCustomMatch}
                onOpenFruitbook={() => onSetPanel('fruitbook')}
                onOpenRank={() => {
                  onSetCloudSubTab('rank');
                  onSetPanel('cloudPanel51');
                }}
              />
            )}

            {activePanel === 'profile' && (
              <ProfilePanel
                nick={nick}
                profile={profile}
                bestMass={bestMass}
                legend={legend}
                progress23={progress23}
                cloudProfile={cloudProfile}
                accountToken={accountToken}
                onOpenCloud={() => onSetPanel('cloudPanel51')}
                onOpenRecords={() => onSetPanel('records')}
                onOpenCommunity={() => onSetPanel('community52')}
                onOpenAuth={props.onOpenAuthModal}
                onCloudAction={props.onCloudAction}
                onCloudRequest={props.onCloudRequest}
                onUpdateCloudProfile={props.onUpdateCloudProfile}
              />
            )}

            {activePanel === 'cloudPanel51' && (
              <CloudPanel
                tab={cloudSubTab}
                onTabChange={onSetCloudSubTab}
                accountToken={accountToken}
                cloudProfile={cloudProfile}
                serverUrl={props.serverUrl}
                officialServer={props.officialServer}
                onLoginSuccess={props.onLoginSuccess}
                onLogout={props.onLogout}
                onUpdateCloudProfile={props.onUpdateCloudProfile}
                onCloudAction={props.onCloudAction}
                onCloudRequest={props.onCloudRequest}
                onOpenAuthModal={props.onOpenAuthModal}
                onAcceptInvite={props.onAcceptInvite}
                onSetSkin={props.onSelectSkin}
              />
            )}

            {activePanel === 'community52' && (
              <CommunityPanel
                accountToken={accountToken}
                onCloudAction={props.onCloudAction}
                onCloudRequest={props.onCloudRequest}
                onOpenAuth={props.onOpenAuthModal}
              />
            )}

            {activePanel === 'universe70' && (
              <UniversePanel
                accountToken={accountToken}
                cloudProfile={cloudProfile}
                onCloudAction={props.onCloudAction}
                onCloudRequest={props.onCloudRequest}
                onUpdateCloudProfile={props.onUpdateCloudProfile}
                onOpenAuth={props.onOpenAuthModal}
              />
            )}

            {activePanel === 'settings' && (
              <SettingsPanel
                settings={settings}
                onUpdate={props.onUpdateSettings}
                onOpenControlEditor={props.onOpenControlEditor}
                onExportBackup={props.onExportBackup}
                onImportBackup={props.onImportBackup}
              />
            )}
          </>
        )}
      </div>

      <nav className="subnav" aria-label="Navegación principal">
        <button type="button" onClick={() => onSetPanel(null)}>
          <PremiumIcon name="home" />
          Inicio
        </button>
        <button type="button" onClick={() => onSetPanel('skins')}>
          <PremiumIcon name="collection" />
          Colección
        </button>
        <button type="button" onClick={() => onSetPanel('maps')}>
          <PremiumIcon name="map" />
          Mundo
        </button>
        <button
          type="button"
          onClick={() => {
            onSetLegendTab('shop');
            onSetPanel('legendPanel');
          }}
        >
          <PremiumIcon name="shop" />
          {tr('LEYENDAS', lang)}
        </button>
        <button type="button" onClick={props.onOpenFriendsOverlay}>
          <PremiumIcon name="social" />
          Social
        </button>
        <button type="button" onClick={() => onSetPanel('records')}>
          <PremiumIcon name="trophy" />
          Logros
        </button>
        <button type="button" onClick={() => onSetPanel('profile')}>
          <PremiumIcon name="user" />
          Perfil
        </button>
        <button type="button" onClick={() => onSetPanel('universe70')}>
          <PremiumIcon name="crown" />
          Universo
        </button>
        <button type="button" onClick={() => onSetPanel('settings')}>
          <PremiumIcon name="settings" />
          Ajustes
        </button>
        <button
          type="button"
          onClick={() => props.onUpdateSettings({ soundOn: !settings.soundOn })}
        >
          <span>{settings.soundOn ? '♫' : '🔇'}</span>
          Música
        </button>
      </nav>
    </div>
  );
};
