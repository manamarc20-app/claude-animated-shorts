// Channel brand palette (IDENTITY.md section 4). One place to change the look of every Short.
// Lessons kept from the original engine (build.ts comments): near-neutral or pale grey walls turn lavender in the
// blue-violet shade, so walls stay WARM (cream, warm sage, sand). Brand blue and brand orange go on small surfaces
// (shutters, doors, roofs, banners, props) where they read as accents, never as large wall areas.

export const BRAND = {
  orange: "#FF6B1A",   // Témoin / one accent object per shot
  planBlue: "#2B4C7E", // technical diagrams, shutters, cool shadows
  cream: "#F4E9D2",    // notebook paper, light walls
  sage: "#8FA98A",     // vegetation, secondary objects
  ink: "#1B1F2A",      // Témoin and notebook ink
};

// Albedos actually painted in 3D (slightly muted versions so the grade and the two-tone light do not over-saturate).
export const BRAND_3D = {
  orangeAlb: "#e8692a",  // orange on lit surfaces lands close to BRAND.orange after the grade
  blueAlb: "#34558a",
  creamWall: "#ecdcb8",
  sageWall: "#b9bf92",   // warm sage (yellow-leaning so it never goes grey-lilac in shade)
  sandWall: "#dcc497",
  roofSlate: "#5f6f8c",  // blue-slate roofs: ties the town to the plan blue
  roofTerra: "#c9775a",
};

/** House styles: cream / warm sage / sand walls, blue or orange shutters, slate or terracotta roofs.
 *  Orange is limited to 3 of 8 styles so it stays an accent, not the dominant colour. */
export const BRAND_STYLES = [
  { wall: BRAND_3D.creamWall, shutter: BRAND_3D.blueAlb, roof: BRAND_3D.roofSlate },
  { wall: BRAND_3D.sageWall, shutter: BRAND_3D.orangeAlb, roof: BRAND_3D.roofTerra },
  { wall: BRAND_3D.sandWall, shutter: BRAND_3D.blueAlb, roof: BRAND_3D.roofTerra },
  { wall: "#efdcb8", shutter: BRAND_3D.blueAlb, roof: BRAND_3D.roofSlate, timber: true },
  { wall: BRAND_3D.creamWall, shutter: BRAND_3D.orangeAlb, roof: BRAND_3D.roofSlate },
  { wall: BRAND_3D.sageWall, shutter: BRAND_3D.blueAlb, roof: BRAND_3D.roofTerra },
  { wall: BRAND_3D.sandWall, shutter: BRAND_3D.orangeAlb, roof: BRAND_3D.roofSlate },
  { wall: "#e3d2b8", shutter: BRAND_3D.blueAlb, roof: BRAND_3D.roofSlate, brick: true },
];

/** Vegetation: slightly less saturated, sage-leaning greens instead of the bright storybook greens. */
export const BRAND_GREENS = ["#6f9e58", "#62924f", "#7caa62"];
export const BRAND_LEAF = ["#6a9c4e", "#5d8f46", "#78a85a", "#64974c", "#548545"];
export const BRAND_HILLS = ["#86a866", "#78995c", "#93b273"];

/** Banners: brand orange and brand blue. */
export const BRAND_BANNERS: Record<string, string> = { "banner-red": BRAND_3D.orangeAlb, "banner-green": BRAND_3D.blueAlb };
