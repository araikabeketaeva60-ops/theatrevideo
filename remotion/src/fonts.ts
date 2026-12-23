import "@fontsource/montserrat/500.css"; import "@fontsource/montserrat/700.css"; import "@fontsource/montserrat/800.css"; import "@fontsource/montserrat/900.css";
import {continueRender,delayRender} from "remotion";
const h=delayRender("fonts");
Promise.all([500,700,800,900].map(w=>document.fonts.load(`${w} 40px Montserrat`,"AbcАбвӘҒҚҢӨҰҮІҺәғқңөұүіһ№«»“”—")))
 .then(()=>continueRender(h));
