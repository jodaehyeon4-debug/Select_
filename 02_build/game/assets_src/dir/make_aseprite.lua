-- 연출 엔진 도트 시트 → .aseprite(프레임·태그·프레임 시간). 원본 스크립트: 02_build/game/tools/draw_dir_*.py
local dir = app.params.dir
local out = {}
local function make(name, fw, fh, tags)
  local sheet = Image{ fromFile = dir .. "/" .. name .. ".png" }
  local n = math.floor(sheet.width / fw)
  local spr = Sprite(fw, fh, ColorMode.RGB)
  for i = 2, n do spr:newEmptyFrame() end
  for i = 1, n do local img = Image(fw, fh, ColorMode.RGB); img:drawImage(sheet, Point(-(i-1)*fw, 0)); spr:newCel(spr.layers[1], spr.frames[i], img, Point(0,0)) end
  spr.layers[1].name = name
  for _, t in ipairs(tags) do local tg = spr:newTag(t[2]+1, t[3]+1); tg.name = t[1]; for k = t[2]+1, t[3]+1 do spr.frames[k].duration = 1 / t[4] end end
  spr:saveAs(dir .. "/" .. name .. ".aseprite"); spr:close(); out[#out+1] = name .. "(" .. n .. ")"
end
make("hero", 48, 34, {{"idle",0,3,4},{"walk",4,11,10},{"talk",12,13,6},{"walk_sad",14,21,8},{"idle_home",22,25,4},{"walk_line",26,33,6},{"tiptoe",34,41,6},{"stop",42,43,6},{"look_up",44,45,2},{"look_down",46,47,2},{"hesitate",48,53,5},{"step_back",54,57,8},{"sigh",58,61,5},{"cough",62,65,9},{"reach",66,69,6},{"push",70,71,4},{"surprise",72,73,8},{"rub_eyes",74,77,6},{"peek",78,79,2},{"call",80,81,5},{"turn",82,82,1},{"turn_away",83,84,6},{"brush",85,86,8},{"hand_up",87,89,6},{"hand_down",90,92,6},{"sit_desk",93,94,2},{"write",95,96,5},{"erase",97,100,10},{"brush_crumbs",101,102,6},{"sit_chair",103,106,2},{"peek_back",107,108,2},{"reach_desk",109,111,5},{"insert_cd",112,114,5},{"sit_glow",115,117,2},{"sit_eat",118,120,3},{"sit_nod",121,123,6},{"spoon_freeze",124,125,2},{"spoon_down",126,127,3},{"balance",128,129,4},{"stumble",130,132,7},{"give_bill",133,134,3},{"bow",135,137,5},{"hold_cd",138,139,2},{"bed_lie",140,140,1},{"bed_wide",141,144,2},{"bed_toss",145,148,4},{"bed_situp",149,150,3}})
make("jaemin", 48, 34, {{"idle",0,3,4},{"walk",4,11,10},{"talk",12,13,6},{"plead",14,15,4},{"arms_cross",16,17,2},{"sulk",18,18,1}})
make("seoyun", 48, 34, {{"idle",0,3,4},{"walk",4,11,10},{"talk",12,13,6},{"point",14,15,5},{"pack_pencil",16,18,4},{"sulk",19,19,1}})
make("owner", 44, 40, {{"work",0,5,5},{"idle",6,9,3},{"look_back",10,11,3},{"straighten",12,13,4},{"glasses",14,18,4},{"wipe",19,22,6},{"talk",23,24,6},{"talk_still",25,25,1},{"smile",26,26,1},{"give",27,28,3},{"hold_cd",29,29,1},{"walk",30,37,7},{"stand",38,38,1}})
make("mom", 44, 40, {{"idle_warm",0,3,2},{"serve_dish",4,7,4},{"talk",8,9,6},{"nod",10,13,6},{"kitchen_busy",14,17,4},{"walk",18,25,10},{"stand",26,26,1}})
make("emote_bubble", 18, 16, {{"emote_bubble",0,2,24}})
make("emote_tangle", 18, 16, {{"emote_tangle",0,7,10}})
make("emote_question", 18, 16, {{"emote_question",0,3,6}})
make("emote_exclaim", 18, 16, {{"emote_exclaim",0,3,10}})
make("emote_dots", 18, 16, {{"emote_dots",0,3,3}})
make("emote_sparkle", 18, 16, {{"emote_sparkle",0,3,8}})
make("emote_cloud", 18, 16, {{"emote_cloud",0,3,6}})
make("emote_heartbreak", 18, 16, {{"emote_heartbreak",0,3,6}})
make("emote_sweat", 10, 12, {{"emote_sweat",0,3,6}})
make("emote_sigh", 16, 12, {{"emote_sigh",0,4,7}})
make("emote_cough", 16, 12, {{"emote_cough",0,3,10}})
make("emote_music", 18, 16, {{"emote_music",0,1,4}})
make("prop_door", 26, 54, {{"prop_door",0,4,10}})
make("prop_bell", 9, 9, {{"prop_bell",0,3,12}})
make("prop_pendulum", 9, 14, {{"prop_pendulum",0,7,8}})
make("prop_leaf", 5, 5, {{"prop_leaf",0,3,6}})
make("prop_cd", 10, 10, {{"prop_cd",0,2,6}})
make("prop_sign", 14, 16, {{"prop_sign",0,3,4}})
make("prop_puff", 16, 10, {{"prop_puff",0,3,10}})
make("prop_cat", 16, 13, {{"prop_cat",0,5,4}})
make("prop_cls_door", 28, 56, {{"prop_cls_door",0,4,10}})
make("prop_map", 30, 6, {{"prop_map",0,1,2}})
make("prop_notebook", 10, 5, {{"prop_notebook",0,3,2}})
make("prop_pencilcase", 10, 5, {{"prop_pencilcase",0,1,2}})
make("prop_steam", 8, 14, {{"prop_steam",0,3,4}})
make("prop_clock_night", 12, 12, {{"prop_clock_night",0,3,2}})
make("prop_room_door", 28, 56, {{"prop_room_door",0,1,2}})
make("prop_cd_case", 12, 8, {{"prop_cd_case",0,2,2}})
make("prop_pc_tower", 18, 26, {{"prop_pc_tower",0,3,2}})
make("prop_monitor", 30, 26, {{"prop_monitor",0,3,4}})
print("saved: " .. table.concat(out, ", "))
