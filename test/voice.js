// The game must pick a female voice that is on the device. Paste into the browser console as (…)() on the title screen.
async () => {
  await new Promise(r => setTimeout(r, 1500)); const V = (name, lang, localService = true, voiceURI = name) => ({ name, lang, localService, voiceURI });
  const lists = {
    iPad: [V('Daniel', 'en-GB'), V('Karen', 'en-AU'), V('Moira', 'en-IE'), V('Rishi', 'en-IN'), V('Samantha', 'en-US'), V('Tessa', 'en-ZA'), V('Amélie', 'fr-CA')],
    'iPad with a better voice': [V('Daniel (Enhanced)', 'en-GB'), V('Karen', 'en-AU'), V('Samantha', 'en-US'), V('Serena (Premium)', 'en-GB'), V('Kate', 'en-GB')],
    Windows: [V('Microsoft George - English (United Kingdom)', 'en-GB'), V('Microsoft Hazel - English (United Kingdom)', 'en-GB'), V('Microsoft Susan - English (United Kingdom)', 'en-GB'), V('Microsoft Sonia Online (Natural) - English (United Kingdom)', 'en-GB', false)],
    Android: [V('en-gb-x-rjs-local', 'en_GB'), V('en-gb-x-gbb-local', 'en_GB'), V('en-gb-x-gba-local', 'en_GB'), V('en-us-x-iol-local', 'en_US')],
    'only men': [V('Daniel', 'en-GB'), V('Fred', 'en-US')], 'no names': [V('English United Kingdom', 'en_GB'), V('English United States', 'en_US')], none: [], 'only online': [V('Google UK English Female', 'en-GB', false)],
  };
  const res = {}; for (const k in lists) { const p = pickVoice(lists[k]); res[k] = p && [p.voice.name, p.girl]; } const own = pickVoice(speechSynthesis.getVoices()); res.thisDevice = own && [own.voice.name, own.girl];
  // what really gets spoken
  const said = [], real = SpeechSynthesis.prototype.speak; SpeechSynthesis.prototype.speak = u => said.push([u.text, u.voice?.name, +u.pitch.toFixed(2), u.rate]); const was = false;
  muted = false; speak('Hello, I am here'); speak('THERE IS MORE ZOMBIES AND MONSTERS!', true); muted = true; speak('nothing'); muted = was; SpeechSynthesis.prototype.speak = real; res.said = said;
  // and that the device starts to speak
  if (!was) { speak('Hello'); res.started = await new Promise(r => { speak.last.onstart = () => r(true); speak.last.onerror = e => r(e.error); setTimeout(() => r('silent'), 4000); }); speechSynthesis.cancel(); }
  return res;
}
