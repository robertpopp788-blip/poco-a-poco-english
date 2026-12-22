#!/bin/bash
# house: Blender -> next/models. The real work is in ../build.sh, which finds Blender by itself.
exec bash "$(dirname "$0")/../build.sh" house
