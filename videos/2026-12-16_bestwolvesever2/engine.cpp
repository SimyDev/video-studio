// One translation unit. Order matters: each file uses the ones above it.
#include "core.hpp"     // math, camera, rasterizer, primitives
#include "light.hpp"    // palettes, shadow map, per-look shading
#include "props.hpp"    // furniture and handheld objects
#include "rig.hpp"      // people
#include "world.hpp"    // streets, vehicles, markers, paths, small people
#include "sets.hpp"     // skies, floors, scenery
#include "mitch.hpp"    // THE CHANNEL: Mitch, the mascot, and his poses
#include "toybox.hpp"   // THE CHANNEL: host, drivers, car, bag, burger, city, the dispatch machine
#include "scene.hpp"    // THIS FILM: what stands where, and how it moves
#include "render.hpp"   // passes and the draw3d entry point
