// Design sheets: one mascot per pair of shots, full length and face. solo(1) to solo(5) for turntables.
#pragma once
#include "mascots.hpp"
void foreground(){int n=shot/2;Pose p=standing(n);if(shot%2&&n!=MINH)atSides(p);mascot(n,p);}
void solo(int n){Pose p=standing(n-1);mascot(n-1,p);}
