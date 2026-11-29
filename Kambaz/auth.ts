// Role rules shared by every route file.
// Faculty-side roles may edit course content; students may only read it.
export const EDITOR_ROLES = ["FACULTY", "TA", "ADMIN"];

export const currentUserOf = (req) => req.session["currentUser"];
export const isEditor = (user) => !!user && EDITOR_ROLES.includes(user.role);

// 401 when nobody is signed in.
export function requireSignedIn(req, res, next) {
  if (!currentUserOf(req)) {
    res.sendStatus(401);
    return;
  }
  next();
}

// 401 when signed out, 403 when signed in as a student.
export function requireEditor(req, res, next) {
  const user = currentUserOf(req);
  if (!user) {
    res.sendStatus(401);
    return;
  }
  if (!isEditor(user)) {
    res.sendStatus(403);
    return;
  }
  next();
}
