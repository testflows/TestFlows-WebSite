import { isSignedIn } from "./session.js?v=716c28cf15ba";

window.location.replace(
  isSignedIn() ? "/machine/portal/account/" : "/machine/portal/login/"
);
