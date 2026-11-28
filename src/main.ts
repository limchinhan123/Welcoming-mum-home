import './ui/tokens.css';
import './ui/styles.css';
import { readFlags } from './app/flags';

const flags = readFlags();

if (flags.lab === 'characters') {
  void import('./lab/CharacterLab').then((mod) => mod.startLab());
} else {
  void import('./app/App').then((mod) => mod.startApp());
}
