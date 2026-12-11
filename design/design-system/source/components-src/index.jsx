import * as U from './util.jsx';
import * as C from './core.jsx';
import * as O from './overlay.jsx';
import * as D from './data.jsx';
import * as G from './charts.jsx';
import * as B from './bakery.jsx';
import * as BR from './brand.jsx';
import { sample } from './sample.js';

const api = { ...C, ...O, ...D, ...G, ...B, ...BR, Icon: U.Icon, Spinner: U.Spinner, VisuallyHidden: U.VisuallyHidden, format: U.format, iconNames: U.iconNames, cx: U.cx, useNow: U.useNow, sample };
window.Pidols = Object.assign(window.Pidols || {}, api);
