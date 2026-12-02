import { createRoot } from 'react-dom/client';
import '../../bpl-tools/Admin/style.scss';
import DealPage from '../../bpl-tools/Admin/DealPage';
import App from './App';
import { dashboardInfo, dealPageInfo } from './utils/data';

// Reads the JSON printed on the container, renders into it, then removes the attribute
const mount = (id, render) => {
  const el = document.getElementById(id);

  // Freemius opt-in/licence screens render on these pages in place of the container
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

  // The sale page, shown under its own submenu while a sale runs
  mount('atbDeal', info => <DealPage {...dealPageInfo(info)} />);
});
