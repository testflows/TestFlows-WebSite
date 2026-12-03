import { isSignedIn } from "./session.js?v=dea44fb87756";

window.location.replace(
  isSignedIn() ? "/machine/portal/account/" : "/machine/portal/login/"
);
