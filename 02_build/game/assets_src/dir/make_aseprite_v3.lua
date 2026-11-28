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
make("hero", 48, 34, {{"idle",0,3,4},{"walk",4,11,10},{"talk",12,13,6},{"walk_sad",14,21,8},{"idle_home",22,25,4},{"walk_line",26,33,6},{"tiptoe",34,41,6},{"stop",42,43,6},{"look_up",44,45,2},{"look_down",46,47,2},{"hesitate",48,53,5},{"step_back",54,57,8},{"sigh",58,61,5},{"cough",62,65,9},{"reach",66,69,6},{"push",70,71,4},{"surprise",72,73,8},{"rub_eyes",74,77,6},{"peek",78,79,2},{"call",80,81,5},{"turn",82,82,1},{"turn_away",83,84,6},{"brush",85,86,8},{"hand_up",87,89,6},{"hand_down",90,92,6},{"sit_desk",93,94,2},{"write",95,96,5},{"erase",97,100,10},{"brush_crumbs",101,102,6},{"sit_chair",103,106,2},{"peek_back",107,108,2},{"reach_desk",109,111,5},{"insert_cd",112,114,5},{"sit_glow",115,117,2},{"sit_eat",118,120,3},{"sit_nod",121,123,6},{"spoon_freeze",124,125,2},{"spoon_down",126,127,3},{"balance",128,129,4},{"stumble",130,132,7},{"give_bill",133,134,3},{"bow",135,137,5},{"palms",138,139,2},{"sit_palms",140,140,1},{"fidget",141,142,3},{"hands_behind",143,144,2},{"kick",145,147,6},{"hold_cd",148,149,2},{"bed_lie",150,150,1},{"bed_wide",151,154,2},{"bed_toss",155,158,4},{"bed_situp",159,160,3}})
make("jaemin", 48, 34, {{"idle",0,3,4},{"walk",4,11,10},{"talk",12,13,6},{"hold_drawing",14,15,3},{"plead",16,17,4},{"arms_cross",18,19,2},{"sulk",20,20,1}})
make("seoyun", 48, 34, {{"idle",0,3,4},{"walk",4,11,10},{"talk",12,13,6},{"point",14,15,5},{"pack_pencil",16,18,4},{"sulk",19,19,1}})
make("owner", 44, 40, {{"work",0,5,5},{"idle",6,9,3},{"look_back",10,11,3},{"straighten",12,13,4},{"glasses",14,18,4},{"wipe",19,22,6},{"talk",23,24,6},{"talk_still",25,25,1},{"smile",26,26,1},{"give",27,28,3},{"hold_cd",29,29,1},{"walk",30,37,7},{"stand",38,38,1}})
make("mom", 44, 40, {{"idle_warm",0,3,2},{"serve_dish",4,7,4},{"talk",8,9,6},{"nod",10,13,6},{"kitchen_busy",14,17,4},{"walk",18,25,10},{"sweep",26,29,5},{"wipe_table",30,33,6},{"scold",34,35,6},{"door_peek",36,37,3},{"stand",38,38,1}})
make("no", 44, 40, {{"idle",0,3,3},{"wave",4,5,4},{"talk",6,7,6},{"point",8,9,4},{"tap",10,11,6},{"smile",12,12,1},{"walk",13,20,9},{"stand",21,21,1}})
make("hero_d", 48, 34, {{"idle",0,3,4},{"walk",4,11,10},{"talk",12,13,6},{"look_down",14,15,2},{"surprise",16,17,8},{"look_up",18,18,1},{"reach",19,20,3},{"hold_watch",21,22,2},{"point_q",23,23,1}})
make("hero_a", 44, 40, {{"idle",0,3,3},{"walk",4,11,10},{"talk",12,13,6},{"walk_sad",14,21,8},{"stop",22,22,1},{"look_up",23,23,1},{"look_down",24,25,2},{"hesitate",26,29,4},{"step_back",30,32,7},{"sigh",33,36,5},{"cough",37,40,9},{"rub_eyes",41,44,6},{"peek",45,46,2},{"surprise",47,48,8},{"reach",49,50,5},{"push",51,52,4},{"call",53,53,1},{"brush",54,55,8},{"turn",56,56,1},{"turn_away",57,58,6},{"stumble",59,61,7},{"fix_muffler",62,63,3},{"give_bill",64,64,1},{"bow",65,67,5},{"hold_cd",68,68,1},{"phone",69,70,2},{"fidget",71,72,3},{"sit_chair",73,76,2},{"write",77,78,5},{"erase",79,82,10},{"sit_eat",83,85,3},{"spoon_down",86,87,3},{"sit_phone",88,89,2},{"sit_type",90,91,6},{"reach_desk",92,94,5},{"insert_cd",95,96,5},{"sit_glow",97,98,2},{"peek_back",99,99,1},{"stand",100,100,1}})
make("hero_ah", 44, 40, {{"idle",0,3,3},{"walk",4,11,10},{"talk",12,13,6},{"walk_sad",14,21,8},{"stop",22,22,1},{"look_up",23,23,1},{"look_down",24,25,2},{"hesitate",26,29,4},{"step_back",30,32,7},{"sigh",33,36,5},{"cough",37,40,9},{"rub_eyes",41,44,6},{"peek",45,46,2},{"surprise",47,48,8},{"reach",49,50,5},{"push",51,52,4},{"call",53,53,1},{"brush",54,55,8},{"turn",56,56,1},{"turn_away",57,58,6},{"stumble",59,61,7},{"fix_muffler",62,63,3},{"give_bill",64,64,1},{"bow",65,67,5},{"hold_cd",68,68,1},{"phone",69,70,2},{"fidget",71,72,3},{"sit_chair",73,76,2},{"write",77,78,5},{"erase",79,82,10},{"sit_eat",83,85,3},{"spoon_down",86,87,3},{"sit_phone",88,89,2},{"sit_type",90,91,6},{"reach_desk",92,94,5},{"insert_cd",95,96,5},{"sit_glow",97,98,2},{"peek_back",99,99,1},{"stand",100,100,1}})
make("jaemin_a", 44, 40, {{"idle",0,3,3},{"walk",4,11,10},{"talk",12,13,6},{"plead",14,15,4},{"arms_cross",16,16,1},{"sulk",17,17,1},{"stand",18,18,1}})
make("seoyun_a", 44, 40, {{"idle",0,3,3},{"walk",4,11,10},{"talk",12,13,6},{"point",14,15,5},{"pack_papers",16,17,3},{"sulk",18,18,1},{"stand",19,19,1}})
make("hero_a_bed", 56, 34, {{"bed_lie",0,0,1},{"bed_wide",1,4,2},{"bed_toss",5,8,4},{"bed_situp",9,9,2}})
make("prop_cap", 13, 7, {{"prop_cap",0,0,1}})
make("prop_handcar", 64, 34, {{"prop_handcar",0,3,8}})
make("prop_lever", 14, 20, {{"prop_lever",0,2,4}})
make("prop_watch_big", 44, 48, {{"prop_watch_big",0,3,2}})
make("prop_heroback", 72, 68, {{"prop_heroback",0,2,2}})
make("prop_screen_big", 96, 80, {{"prop_screen_big",0,2,2}})
make("prop_jar_broken", 26, 8, {{"prop_jar_broken",0,1,1}})
make("prop_cups_broken", 40, 10, {{"prop_cups_broken",0,1,1}})
make("prop_tablecloth", 68, 9, {{"prop_tablecloth",0,1,1}})
make("prop_broom_tip", 70, 40, {{"prop_broom_tip",0,2,6}})
make("prop_reflect", 48, 28, {{"prop_reflect",0,1,2}})
make("prop_shoes", 72, 36, {{"prop_shoes",0,3,3}})
make("prop_drawing", 44, 8, {{"prop_drawing",0,1,1}})
make("prop_scissors", 10, 6, {{"prop_scissors",0,0,1}})
make("prop_stone", 4, 3, {{"prop_stone",0,0,1}})
make("prop_laptop", 30, 20, {{"prop_laptop",0,5,4}})
make("prop_barrier", 80, 40, {{"prop_barrier",0,2,4}})
make("prop_btnplate", 22, 28, {{"prop_btnplate",0,0,1}})
make("prop_note", 9, 6, {{"prop_note",0,0,1}})
make("prop_coin", 6, 6, {{"prop_coin",0,1,2}})
make("prop_ring_big", 96, 96, {{"prop_ring_big",0,0,1}})
make("prop_room_door", 28, 56, {{"prop_room_door",0,2,2}})
print("saved: " .. table.concat(out, ", "))
