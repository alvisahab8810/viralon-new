// utils/caseStudyImage.js — the one picture a case study is shown with.
//
// The /case-study cards and both pictures on the home page ask here, so a new
// hero picture saved in HQ changes all of them together. The home-rail picture
// and the logo only stand in when a study has no hero picture.
//
// Kept apart from utils/caseStudy.js, which pulls in the database and cannot
// be imported by a component.
export const caseStudyImage = (study) =>
  study?.hero?.media?.image ||
  study?.hero?.media?.poster ||
  study?.home?.image ||
  study?.brandLogo ||
  "";
