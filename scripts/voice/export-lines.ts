import { writeFileSync } from 'node:fs';
import { VOICE_LINES } from '../../src/content/voice-lines.ts';

writeFileSync('public/audio/voice/lines.json', JSON.stringify(VOICE_LINES, null, 2));
console.log(`wrote ${VOICE_LINES.length} lines`);
