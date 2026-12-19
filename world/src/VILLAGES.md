# Village builders

Add `world/src/village_en.py`, `village_es.py` or `village_geo.py`. The matching ISLAND build automatically uses it instead of the small island ground, paths and foliage.

- Set RADIUS (physical shore, e.g. 30) and BUILDINGS (all existing BLD keys mapped to Blender x,y pairs). The shared builder makes the game buildings facing the origin, door empties, dock, boat, distant islands and sky.
- Define build(ctx). ctx exposes the builder helpers and constants as attributes including Paint, M, Group, BLD, door_at(key), DOCK, BOAT_AT. Append scenery circles (x,y,r) to ctx.colliders in Blender coordinates. Leave the centre clear for the guide and player. The dock runs from (2,1.8-RADIUS) to (2,-3.2-RADIUS).
- Create meshes named island and paths for picking. Merge scenery by neighbourhood using chunk_* names. Optional detail_* batches fade out of use at distance, idle_* meshes bob at their own origin. Use a local pivot at the feet for animals. Bake vertex colour via Paint to keep each batch to one draw.
- Return a dict of extra layout fields in Three coordinates (x,-y). streets is a list of polylines of [x,z] pairs for the map. Optional bounds is a walkable polygon of [x,z] pairs. Otherwise the walkable radius defaults to RADIUS minus 1.3. Keep the shore at the dock close to RADIUS. Do not replace the existing buildings, trees, boat or dock fields.
- Run Blender with ISLAND set to your side, then bash world/src/build.sh js. The JS bundle includes the English and Geography layouts. Rebuild the bundle after merging island branches.

