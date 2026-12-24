import { useState, useEffect, useCallback, useRef } from 'react';
import axios, { AxiosError } from 'axios';
import { allVaccentVoices, VoiceData } from './voices';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3012/api/v1';
const STATUS_POLL_INTERVAL = 3000;

type LangCode = 'a' | 'b' | 'f' | 'h' | 'i' | 'j' | 'z';

interface ServerStatus {
  status: 'loaded' | 'unloaded' | 'unknown';
  lang_code: LangCode | null;
}

const LANGUAGES: { code: LangCode; name: string; native: string; flag: string }[] = [
  { code: 'a', name: 'American English', native: 'English (US)', flag: '????' },
  { code: 'b', name: 'British English', native: 'English (UK)', flag: '????' },
  { code: 'f', name: 'French', native: 'Français', flag: '????' },
  { code: 'h', name: 'Hindi', native: '??????', flag: '????' },
  { code: 'i', name: 'Italian', native: 'Italiano', flag: '????' },
  { code: 'j', name: 'Japanese', native: '???', flag: '????' },
  { code: 'z', name: 'Mandarin Chinese', native: '??', flag: '????' },
];

const SAMPLE_TEXT: Record<LangCode, string> = {
  a: 'Hey there! Welcome to Vaccent. This is a quick sample in American English.',
  b: 'Hello from London! Welcome to Vaccent. This is a quick sample in British English.',
  f: 'Bonjour ! Bienvenue sur Vaccent. Voici un court exemple en français.',
  h: '??????! Vaccent ??? ???? ?????? ??? ?? ?????? ??? ?? ???? ?? ?????? ???',
  i: 'Ciao! Benvenuto su Vaccent. Questo è un breve esempio in italiano.',
  j: '?????!Vaccent??????????????????????',
  z: '??!???? Vaccent???????????',
};

function App() {
  const [text, setText] = useState('');
  const [serverStatus, setServerStatus] = useState<ServerStatus>({ status: 'unknown', lang_code: null });
  const [selectedLangCode, setSelectedLangCode] = useState<LangCode>('b');
  const [availableVoices, setAvailableVoices] = useState<VoiceData[]>([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [speed, setSpeed] = useState(1.0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [isSwitchingLanguage, setIsSwitchingLanguage] = useState(false);
  const [isLoadingSpeech, setIsLoadingSpeech] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const selectedLanguage = LANGUAGES.find((language) => language.code === selectedLangCode)!;

  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }, []);

  const fetchServerStatus = useCallback(async (showLoading = false): Promise<ServerStatus> => {
    if (showLoading) setIsLoadingStatus(true);
    try {
      const response = await axios.get<ServerStatus>(`${API_BASE_URL}/admin/status`, { timeout: 10000 });
      const receivedCode = response.data.lang_code;
      const validCode = receivedCode && LANGUAGES.some((language) => language.code === receivedCode)
        ? receivedCode
        : null;
      const statusData: ServerStatus = { ...response.data, lang_code: validCode };
      setServerStatus(statusData);
      setError(null);
      return statusData;
    } catch (err) {
      console.error('Error fetching server status:', err);
      const unavailable: ServerStatus = { status: 'unknown', lang_code: null };
      setServerStatus(unavailable);
      setError('Unable to reach the Vaccent API. Check that the backend is running.');
      return unavailable;
    } finally {
      if (showLoading) setIsLoadingStatus(false);
    }
  }, []);

  useEffect(() => {
    fetchServerStatus(true).then((initialStatus) => {
      if (initialStatus.status === 'loaded' && initialStatus.lang_code) {
        setSelectedLangCode(initialStatus.lang_code);
      }
    });
    return () => stopPolling();
  }, [fetchServerStatus, stopPolling]);

  useEffect(() => {
    const filtered = allVaccentVoices.filter((voice) => voice.langCode === selectedLangCode);
    setAvailableVoices(filtered);
    setSelectedVoice((current) => filtered.some((voice) => voice.id === current) ? current : (filtered[0]?.id ?? ''));
    setText(SAMPLE_TEXT[selectedLangCode]);
  }, [selectedLangCode]);

  useEffect(() => {
    if (serverStatus.status === 'unknown' || isLoadingStatus) return;
    if (serverStatus.status === 'loaded' && serverStatus.lang_code === selectedLangCode) {
      stopPolling();
      setIsSwitchingLanguage(false);
      return;
    }

    let cancelled = false;
    const switchLanguage = async () => {
      setIsSwitchingLanguage(true);
      setError(null);
      stopPolling();
      try {
        await axios.post(`${API_BASE_URL}/admin/load_model?lang_code=${selectedLangCode}`, null, { timeout: 30000 });
        if (cancelled) return;
        pollIntervalRef.current = setInterval(async () => {
          const current = await fetchServerStatus();
          if (cancelled) return;
          if (current.status === 'loaded' && current.lang_code === selectedLangCode) {
            stopPolling();
            setIsSwitchingLanguage(false);
          } else if (current.status === 'unloaded' || current.status === 'unknown') {
            stopPolling();
            setIsSwitchingLanguage(false);
            setError(`The ${LANGUAGES.find((language) => language.code === selectedLangCode)?.name} model could not be loaded. Check the backend logs.`);
          }
        }, STATUS_POLL_INTERVAL);
      } catch (err) {
        if (cancelled) return;
        const message = axios.isAxiosError(err)
          ? (err.code === 'ECONNABORTED' ? 'The model-loading request timed out.' : `The server returned an error${err.response ? ` (${err.response.status})` : ''}.`)
          : 'Could not switch the language model.';
        setError(message);
        setIsSwitchingLanguage(false);
      }
    };

    switchLanguage();
    return () => {
      cancelled = true;
      stopPolling();
    };
  }, [selectedLangCode, serverStatus.status, serverStatus.lang_code, isLoadingStatus, fetchServerStatus, stopPolling]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handleGenerateSpeech = useCallback(async () => {
    if (!text.trim()) {
      setError('Add some text before generating speech.');
      return;
    }
    if (!selectedVoice) {
      setError('Choose a voice to continue.');
      return;
    }
    if (isSwitchingLanguage || serverStatus.status !== 'loaded' || serverStatus.lang_code !== selectedLangCode) {
      setError('Please wait until the selected language model is ready.');
      return;
    }

    setIsLoadingSpeech(true);
    setError(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/tts`,
        { text, voice: selectedVoice, speed },
        {
          responseType: 'blob',
          headers: { 'Content-Type': 'application/json', Accept: 'audio/mpeg, audio/wav;q=0.8' },
          timeout: 120000,
        }
      );
      const contentType = response.headers['content-type'] || 'audio/mpeg';
      setAudioUrl(URL.createObjectURL(new Blob([response.data], { type: contentType })));
    } catch (err) {
      console.error('Error generating speech:', err);
      let message = 'Speech generation failed. Please try again.';
      if (axios.isAxiosError(err)) {
        const apiError = err as AxiosError;
        if (apiError.response) {
          message = `API error (${apiError.response.status}).`;
          if (apiError.response.data instanceof Blob) {
            try {
              const body = JSON.parse(await apiError.response.data.text());
              if (body.detail) message += ` ${body.detail}`;
            } catch {
              // Keep the useful status message if the response is not JSON.
            }
          }
        } else if (apiError.request) {
          message = 'No response from the API. Check your backend connection.';
        } else {
          message = apiError.message;
        }
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
    } finally {
      setIsLoadingSpeech(false);
    }
  }, [text, selectedVoice, speed, audioUrl, serverStatus, selectedLangCode, isSwitchingLanguage]);

  const modelReady = serverStatus.status === 'loaded' && serverStatus.lang_code === selectedLangCode && !isSwitchingLanguage;
  const canGenerate = !!text.trim() && !!selectedVoice && modelReady && !isLoadingSpeech;
  const statusLabel = isLoadingStatus
    ? 'Connecting to engine'
    : isSwitchingLanguage
      ? `Loading ${selectedLanguage.name}`
      : modelReady
        ? 'Engine ready'
        : serverStatus.status === 'unloaded'
          ? 'Engine idle'
          : 'Connection unavailable';

  const statusClass = modelReady ? 'ready' : (isSwitchingLanguage || isLoadingStatus ? 'working' : 'offline');

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <a className="brand" href="#" aria-label="Vaccent home">
          <span className="brand-mark"><span /></span>
          <span className="brand-name">vaccent<span className="brand-period">.</span></span>
        </a>
        <div className="topbar-right">
          <span className={`status-pill ${statusClass}`}>
            <span className="status-dot" />
            {statusLabel}
          </span>
          <a className="docs-link" href={`${API_BASE_URL}/docs`} target="_blank" rel="noopener noreferrer">API docs ?</a>
        </div>
      </header>

      <main className="workspace">
        <section className="intro">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR WORDS, WITH A VOICE</div>
          <h1>Give your words<br /><span>a voice.</span></h1>
          <p className="intro-copy">Turn text into natural-sounding speech. Choose a language, find your voice, and let Vaccent do the talking.</p>
        </section>

        <section className="studio-card" aria-label="Text to speech studio">
          <div className="studio-heading">
            <div>
              <div className="section-kicker">THE STUDIO</div>
              <h2>Create your audio</h2>
            </div>
            <span className="studio-tag">TEXT TO SPEECH <span>?</span></span>
          </div>

          <div className="text-panel">
            <div className="field-heading">
              <label htmlFor="text-input">Your script</label>
              <span className="character-count">{text.length.toLocaleString()} <span>characters</span></span>
            </div>
            <textarea
              id="text-input"
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={7}
              placeholder="Type or paste the text you want to bring to life..."
              disabled={isLoadingSpeech || isSwitchingLanguage || !modelReady}
            />
            <div className="text-panel-footer">
              <span>? &nbsp;Tip: punctuation helps create more natural pauses.</span>
              <button type="button" className="text-action" onClick={() => setText('')} disabled={!text || isLoadingSpeech}>Clear text</button>
            </div>
          </div>

          <div className="settings-grid">
            <div className="setting-field">
              <label htmlFor="language-select">LANGUAGE</label>
              <div className="select-wrap">
                <span className="select-emoji">{selectedLanguage.flag}</span>
                <select id="language-select" value={selectedLangCode} onChange={(event) => setSelectedLangCode(event.target.value as LangCode)} disabled={isSwitchingLanguage || isLoadingStatus || isLoadingSpeech}>
                  {LANGUAGES.map((language) => <option key={language.code} value={language.code}>{language.name}</option>)}
                </select>
                <span className="select-chevron">?</span>
              </div>
              <span className="field-hint">{selectedLanguage.native}</span>
            </div>

            <div className="setting-field">
              <label htmlFor="voice-select">VOICE</label>
              <div className="select-wrap">
                <span className="voice-symbol">?</span>
                <select id="voice-select" value={selectedVoice} onChange={(event) => setSelectedVoice(event.target.value)} disabled={isLoadingSpeech || isSwitchingLanguage || availableVoices.length === 0 || !modelReady}>
                  {availableVoices.length === 0
                    ? <option value="">{modelReady ? 'No voices available' : 'Waiting for model...'}</option>
                    : availableVoices.map((voice) => <option key={voice.id} value={voice.id}>{voice.name}</option>)}
                </select>
                <span className="select-chevron">?</span>
              </div>
              <span className="field-hint">{availableVoices.length} {availableVoices.length === 1 ? 'voice' : 'voices'} available</span>
            </div>
          </div>

          <div className="speed-control">
            <div className="speed-label">
              <label htmlFor="speed-slider">SPEECH SPEED</label>
              <span className="speed-number">{speed.toFixed(1)}<small>×</small></span>
            </div>
            <input id="speed-slider" type="range" min="0.5" max="2.0" step="0.1" value={speed} onChange={(event) => setSpeed(parseFloat(event.target.value))} disabled={isLoadingSpeech || isSwitchingLanguage || !modelReady} />
            <div className="range-labels"><span>Slower</span><span>Natural</span><span>Faster</span></div>
          </div>

          {error && <div className="error-banner" role="alert"><span>!</span><p>{error}</p><button type="button" onClick={() => setError(null)} aria-label="Dismiss error">×</button></div>}

          <button className="generate-button" type="button" onClick={handleGenerateSpeech} disabled={!canGenerate}>
            <span className="generate-icon">{isLoadingSpeech ? <span className="spinner" /> : '?'}</span>
            <span>{isLoadingSpeech ? 'Creating your audio...' : isSwitchingLanguage ? 'Preparing language model...' : 'Generate speech'}</span>
            {!isLoadingSpeech && <span className="button-arrow">?</span>}
          </button>
          <p className="generate-note">{isSwitchingLanguage ? 'The selected language model is being prepared. This can take a moment.' : 'Your audio will appear below when it’s ready.'}</p>

          {audioUrl && !isLoadingSpeech && (
            <section className="audio-result" aria-label="Generated audio">
              <div className="result-heading">
                <div className="result-icon">?</div>
                <div><span className="section-kicker">READY TO PLAY</span><h3>Your audio is ready</h3></div>
                <a className="download-link" href={audioUrl} download={`vaccent-${selectedLangCode}-audio.${'mp3'}`}>? <span>Download</span></a>
              </div>
              <audio controls src={audioUrl} key={audioUrl}>Your browser does not support audio playback.</audio>
            </section>
          )}
        </section>

        <div className="below-note">
          <span>?</span> Powered by open-source speech synthesis.
        </div>
      </main>

      <footer className="footer">
        <span>© {new Date().getFullYear()} Vaccent</span>
        <span>MADE FOR THE LOVE OF LANGUAGE <span className="footer-heart">?</span></span>
      </footer>
    </div>
  );
}

export default App;

