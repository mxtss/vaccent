export interface VoiceData {
  id: string;
  name: string;
  langCode: 'a' | 'b' | 'f' | 'h' | 'i' | 'j' | 'z';
  langName: string;
  gender: 'female' | 'male' | 'unknown';
}
  
  // Helper to generate a more readable name
const formatVoiceName = (id: string, gender: 'female' | 'male' | 'unknown'): string => {
    // Basic heuristic: find first underscore, take text after it
    const namePartMatch = id.match(/_(.*)/);
    const namePart = namePartMatch ? namePartMatch[1] : id; // Fallback to full ID if no underscore
    const capitalized = namePart.charAt(0).toUpperCase() + namePart.slice(1);
    const genderTag = gender === 'female' ? '(F)' : gender === 'male' ? '(M)' : '';
    return `${capitalized} ${genderTag}`.trim();
};
const getGenderFromId = (id: string): 'female' | 'male' | 'unknown' => {
  if (id.startsWith('af_') || id.startsWith('bf_') || id.startsWith('ff_') || id.startsWith('hf_') || id.startsWith('if_') || id.startsWith('jf_') || id.startsWith('zf_')) {
      return 'female';
  }
  if (id.startsWith('am_') || id.startsWith('bm_') || id.startsWith('hm_') || id.startsWith('im_') || id.startsWith('jm_') || id.startsWith('zm_')) {
      return 'male';
  }
  return 'unknown';
}
  
export const allVaccentVoices: VoiceData[] = [
  // American English ('a')
  { id: 'af_heart', langCode: 'a', langName: 'American English', gender: getGenderFromId('af_heart'), name: formatVoiceName('af_heart', getGenderFromId('af_heart')) },
  { id: 'af_alloy', langCode: 'a', langName: 'American English', gender: getGenderFromId('af_alloy'), name: formatVoiceName('af_alloy', getGenderFromId('af_alloy')) },
  { id: 'af_aoede', langCode: 'a', langName: 'American English', gender: getGenderFromId('af_aoede'), name: formatVoiceName('af_aoede', getGenderFromId('af_aoede')) },
  { id: 'af_bella', langCode: 'a', langName: 'American English', gender: getGenderFromId('af_bella'), name: formatVoiceName('af_bella', getGenderFromId('af_bella')) },
  { id: 'af_jessica', langCode: 'a', langName: 'American English', gender: getGenderFromId('af_jessica'), name: formatVoiceName('af_jessica', getGenderFromId('af_jessica')) },
  { id: 'af_kore', langCode: 'a', langName: 'American English', gender: getGenderFromId('af_kore'), name: formatVoiceName('af_kore', getGenderFromId('af_kore')) },
  { id: 'af_nicole', langCode: 'a', langName: 'American English', gender: getGenderFromId('af_nicole'), name: formatVoiceName('af_nicole', getGenderFromId('af_nicole')) },
  { id: 'af_nova', langCode: 'a', langName: 'American English', gender: getGenderFromId('af_nova'), name: formatVoiceName('af_nova', getGenderFromId('af_nova')) },
  { id: 'af_river', langCode: 'a', langName: 'American English', gender: getGenderFromId('af_river'), name: formatVoiceName('af_river', getGenderFromId('af_river')) },
  { id: 'af_sarah', langCode: 'a', langName: 'American English', gender: getGenderFromId('af_sarah'), name: formatVoiceName('af_sarah', getGenderFromId('af_sarah')) },
  { id: 'af_sky', langCode: 'a', langName: 'American English', gender: getGenderFromId('af_sky'), name: formatVoiceName('af_sky', getGenderFromId('af_sky')) },
  { id: 'am_adam', langCode: 'a', langName: 'American English', gender: getGenderFromId('am_adam'), name: formatVoiceName('am_adam', getGenderFromId('am_adam')) },
  { id: 'am_echo', langCode: 'a', langName: 'American English', gender: getGenderFromId('am_echo'), name: formatVoiceName('am_echo', getGenderFromId('am_echo')) },
  { id: 'am_eric', langCode: 'a', langName: 'American English', gender: getGenderFromId('am_eric'), name: formatVoiceName('am_eric', getGenderFromId('am_eric')) },
  { id: 'am_fenrir', langCode: 'a', langName: 'American English', gender: getGenderFromId('am_fenrir'), name: formatVoiceName('am_fenrir', getGenderFromId('am_fenrir')) },
  { id: 'am_liam', langCode: 'a', langName: 'American English', gender: getGenderFromId('am_liam'), name: formatVoiceName('am_liam', getGenderFromId('am_liam')) },
  { id: 'am_michael', langCode: 'a', langName: 'American English', gender: getGenderFromId('am_michael'), name: formatVoiceName('am_michael', getGenderFromId('am_michael')) },
  { id: 'am_onyx', langCode: 'a', langName: 'American English', gender: getGenderFromId('am_onyx'), name: formatVoiceName('am_onyx', getGenderFromId('am_onyx')) },
  { id: 'am_puck', langCode: 'a', langName: 'American English', gender: getGenderFromId('am_puck'), name: formatVoiceName('am_puck', getGenderFromId('am_puck')) },
  { id: 'am_santa', langCode: 'a', langName: 'American English', gender: getGenderFromId('am_santa'), name: formatVoiceName('am_santa', getGenderFromId('am_santa')) },

  // British English ('b')
  { id: 'bf_alice', langCode: 'b', langName: 'British English', gender: getGenderFromId('bf_alice'), name: formatVoiceName('bf_alice', getGenderFromId('bf_alice')) },
  { id: 'bf_emma', langCode: 'b', langName: 'British English', gender: getGenderFromId('bf_emma'), name: formatVoiceName('bf_emma', getGenderFromId('bf_emma')) },
  { id: 'bf_isabella', langCode: 'b', langName: 'British English', gender: getGenderFromId('bf_isabella'), name: formatVoiceName('bf_isabella', getGenderFromId('bf_isabella')) },
  { id: 'bf_lily', langCode: 'b', langName: 'British English', gender: getGenderFromId('bf_lily'), name: formatVoiceName('bf_lily', getGenderFromId('bf_lily')) },
  { id: 'bm_daniel', langCode: 'b', langName: 'British English', gender: getGenderFromId('bm_daniel'), name: formatVoiceName('bm_daniel', getGenderFromId('bm_daniel')) },
  { id: 'bm_fable', langCode: 'b', langName: 'British English', gender: getGenderFromId('bm_fable'), name: formatVoiceName('bm_fable', getGenderFromId('bm_fable')) },
  { id: 'bm_george', langCode: 'b', langName: 'British English', gender: getGenderFromId('bm_george'), name: formatVoiceName('bm_george', getGenderFromId('bm_george')) },
  { id: 'bm_lewis', langCode: 'b', langName: 'British English', gender: getGenderFromId('bm_lewis'), name: formatVoiceName('bm_lewis', getGenderFromId('bm_lewis')) },

  // French ('f')
  { id: 'ff_siwis', langCode: 'f', langName: 'French', gender: getGenderFromId('ff_siwis'), name: formatVoiceName('ff_siwis', getGenderFromId('ff_siwis')) },

  // Hindi ('h')
  { id: 'hf_alpha', langCode: 'h', langName: 'Hindi', gender: getGenderFromId('hf_alpha'), name: formatVoiceName('hf_alpha', getGenderFromId('hf_alpha')) },
  { id: 'hf_beta', langCode: 'h', langName: 'Hindi', gender: getGenderFromId('hf_beta'), name: formatVoiceName('hf_beta', getGenderFromId('hf_beta')) },
  { id: 'hm_omega', langCode: 'h', langName: 'Hindi', gender: getGenderFromId('hm_omega'), name: formatVoiceName('hm_omega', getGenderFromId('hm_omega')) },
  { id: 'hm_psi', langCode: 'h', langName: 'Hindi', gender: getGenderFromId('hm_psi'), name: formatVoiceName('hm_psi', getGenderFromId('hm_psi')) },

  // Italian ('i')
  { id: 'if_sara', langCode: 'i', langName: 'Italian', gender: getGenderFromId('if_sara'), name: formatVoiceName('if_sara', getGenderFromId('if_sara')) },
  { id: 'im_nicola', langCode: 'i', langName: 'Italian', gender: getGenderFromId('im_nicola'), name: formatVoiceName('im_nicola', getGenderFromId('im_nicola')) },

  // Japanese ('j')
  { id: 'jf_alpha', langCode: 'j', langName: 'Japanese', gender: getGenderFromId('jf_alpha'), name: formatVoiceName('jf_alpha', getGenderFromId('jf_alpha')) },
  { id: 'jf_gongitsune', langCode: 'j', langName: 'Japanese', gender: getGenderFromId('jf_gongitsune'), name: formatVoiceName('jf_gongitsune', getGenderFromId('jf_gongitsune')) },
  { id: 'jf_nezumi', langCode: 'j', langName: 'Japanese', gender: getGenderFromId('jf_nezumi'), name: formatVoiceName('jf_nezumi', getGenderFromId('jf_nezumi')) },
  { id: 'jf_tebukuro', langCode: 'j', langName: 'Japanese', gender: getGenderFromId('jf_tebukuro'), name: formatVoiceName('jf_tebukuro', getGenderFromId('jf_tebukuro')) },
  { id: 'jm_kumo', langCode: 'j', langName: 'Japanese', gender: getGenderFromId('jm_kumo'), name: formatVoiceName('jm_kumo', getGenderFromId('jm_kumo')) },

  // Mandarin Chinese ('z')
  { id: 'zf_xiaobei', langCode: 'z', langName: 'Mandarin Chinese', gender: getGenderFromId('zf_xiaobei'), name: formatVoiceName('zf_xiaobei', getGenderFromId('zf_xiaobei')) },
  { id: 'zf_xiaoni', langCode: 'z', langName: 'Mandarin Chinese', gender: getGenderFromId('zf_xiaoni'), name: formatVoiceName('zf_xiaoni', getGenderFromId('zf_xiaoni')) },
  { id: 'zf_xiaoxiao', langCode: 'z', langName: 'Mandarin Chinese', gender: getGenderFromId('zf_xiaoxiao'), name: formatVoiceName('zf_xiaoxiao', getGenderFromId('zf_xiaoxiao')) },
  { id: 'zf_xiaoyi', langCode: 'z', langName: 'Mandarin Chinese', gender: getGenderFromId('zf_xiaoyi'), name: formatVoiceName('zf_xiaoyi', getGenderFromId('zf_xiaoyi')) },
  { id: 'zm_yunjian', langCode: 'z', langName: 'Mandarin Chinese', gender: getGenderFromId('zm_yunjian'), name: formatVoiceName('zm_yunjian', getGenderFromId('zm_yunjian')) },
  { id: 'zm_yunxi', langCode: 'z', langName: 'Mandarin Chinese', gender: getGenderFromId('zm_yunxi'), name: formatVoiceName('zm_yunxi', getGenderFromId('zm_yunxi')) },
  { id: 'zm_yunxia', langCode: 'z', langName: 'Mandarin Chinese', gender: getGenderFromId('zm_yunxia'), name: formatVoiceName('zm_yunxia', getGenderFromId('zm_yunxia')) },
  { id: 'zm_yunyang', langCode: 'z', langName: 'Mandarin Chinese', gender: getGenderFromId('zm_yunyang'), name: formatVoiceName('zm_yunyang', getGenderFromId('zm_yunyang')) },

];