import { createRoot } from 'react-dom/client';
import './fonts.scss'; // local Lato/Roboto (replaces the Google Fonts @import of bpl-tools/Admin/style.scss, see build-tools/strip-admin-remote-css.js)
import '../../bpl-tools/Admin/style.scss';
import App from './App';
import { dashboardInfo } from './utils/data';

// Reads the JSON printed on the container, renders into it, then removes the attribute
const mount = (id, render) => {
  const el = document.getElementById(id);

  // The container is missing when another screen renders on this page: nothing to mount
  if (!el) {
    return;
  }

  let info = {};
  try {
    const raw = el.dataset.info;
    if (raw && raw !== 'undefined' && raw !== '') {
      info = JSON.parse(raw);
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('Animated Text Block: Invalid data JSON', e);
  }

  createRoot(el).render(render(info));

  el.removeAttribute('data-info');
};

document.addEventListener('DOMContentLoaded', () => {
  mount('atbDashboard', info => <App {...dashboardInfo(info)} />);
});
