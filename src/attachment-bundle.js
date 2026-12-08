/* 自动生成，勿手改：node tools/bundle.js */
(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  if (root) root.WCP_BUNDLE = data;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  return {
  "format": "wcp-attachment-bundle",
  "version": 1,
  "generatedBy": "tools/bundle.js",
  "attachments": {
    "wind-chime-puppet": {
      "attachment": {
        "format": "wcp-attachment",
        "formatVersion": 1,
        "id": "wind-chime-puppet",
        "name": "纸偶伴奏的风铃布景",
        "subtitle": "Paper Puppet Accompanied Wind-Chime Set",
        "version": "1.0.0",
        "tags": [
          "附件插槽",
          "纸偶",
          "风铃",
          "幕前操作",
          "结算",
          "可编辑试件",
          "参照复演"
        ],
        "entry": "index.html#/play/wind-chime-puppet",
        "playRoute": "#/play/wind-chime-puppet",
        "editorRoute": "#/editor/wind-chime-puppet",
        "materialsRoute": "#/materials/wind-chime-puppet",
        "referenceRoute": "#/reference/wind-chime-puppet",
        "description": "一排活动风铃悬于横梁，两位纸偶手上的丝带会在挥偶时偶然碰响铃片。导演只批准在一个挂点加羊毛毡软垫：垫对了消去误触，垫在尾声信号位则会闷掉演员入场 cue。包含一场重旋律、一场重动作戏，谱面开场才发；幕前实际挥偶、移动铃片，按观众听清的节拍与演员准时出场结算。",
        "directorConstraint": {
          "maxPads": 1,
          "padMaterialId": "mat-felt",
          "rule": "全场只能在一个挂点加装软垫；开场发谱后挂点锁定。"
        },
        "files": {
          "stage": "stage.json",
          "materials": "materials.json",
          "scores": [
            "scores/melody.json",
            "scores/action.json"
          ],
          "specimen": "specimens/opening.specimen.json",
          "reference": "reference/reference-capture.json"
        },
        "handoff": {
          "title": "纸偶伴奏的风铃布景 · 交接包",
          "contains": [
            "attachment.json",
            "stage.json",
            "materials.json",
            "scores/",
            "specimens/"
          ],
          "note": "交给对方者可在「材料回看」中查阅本布景实际使用的每份材料及其批次来源；另行采集的参照单独封存于 reference/，揭晓后方可复演。"
        }
      },
      "stage": {
        "format": "wcp-stage-layout",
        "version": 1,
        "coordinateSystem": {
          "width": 1000,
          "height": 640,
          "groundY": 560,
          "railY": 112,
          "pivotY": 120
        },
        "rail": {
          "x0": 96,
          "x1": 904,
          "materialId": "mat-pine"
        },
        "thresholds": {
          "enterLeftX": 118,
          "enterRightX": 882
        },
        "slots": [
          {
            "id": "p1",
            "label": "挂点一",
            "x": 170,
            "note": "宫",
            "solfege": "do",
            "freq": 523.25,
            "materialId": "mat-brass",
            "role": "最左宫片：甲偶阿绫开场入场 cue，也是丝带偶然碰响的主要热点"
          },
          {
            "id": "p2",
            "label": "挂点二",
            "x": 330,
            "note": "商",
            "solfege": "re",
            "freq": 587.33,
            "materialId": "mat-bronze",
            "role": "左区旋律柱，阿绫入场后主要扫奏位"
          },
          {
            "id": "p3",
            "label": "挂点三",
            "x": 490,
            "note": "角",
            "solfege": "mi",
            "freq": 659.25,
            "materialId": "mat-bamboo",
            "role": "中音旋律柱，参照采集选择的唯一软垫位"
          },
          {
            "id": "p4",
            "label": "挂点四",
            "x": 650,
            "note": "徵",
            "solfege": "sol",
            "freq": 783.99,
            "materialId": "mat-cupronickel",
            "role": "尾声乙偶小钟入场信号位（关键，垫此点会丢尾声）"
          },
          {
            "id": "p5",
            "label": "挂点五",
            "x": 810,
            "note": "羽",
            "solfege": "la",
            "freq": 880,
            "materialId": "mat-steel",
            "role": "右区高频位，小钟入场后扫奏位"
          }
        ],
        "puppets": [
          {
            "id": "A",
            "name": "阿绫",
            "role": "纸偶演员甲（左场）",
            "side": "left",
            "color": "#c8443c",
            "ribbonColor": "#e85d75",
            "ribbonMaterialId": "mat-silk",
            "bodyMaterialId": "mat-paper",
            "frameMaterialId": "mat-bamboo-frame",
            "wingX": 34,
            "markX": 262
          },
          {
            "id": "B",
            "name": "小钟",
            "role": "纸偶演员乙（右场·尾声进场）",
            "side": "right",
            "color": "#3f6fb5",
            "ribbonColor": "#8f7be0",
            "ribbonMaterialId": "mat-silk",
            "bodyMaterialId": "mat-paper",
            "frameMaterialId": "mat-bamboo-frame",
            "wingX": 966,
            "markX": 738
          }
        ],
        "setMaterials": {
          "curtain": "mat-hemp",
          "rail": "mat-pine",
          "pad": "mat-felt"
        }
      },
      "materialsDoc": {
        "format": "wcp-material-ledger",
        "version": 1,
        "attachmentId": "wind-chime-puppet",
        "title": "纸偶伴奏的风铃布景 · 材料台账",
        "collectedFor": "交接回看：对方试玩前可核对本布景实际使用的每一份材料、批次与声学参数",
        "materials": [
          {
            "id": "mat-brass",
            "name": "黄铜铃片",
            "category": "铃片 · 挂点 p1",
            "usedAt": "p1（宫音 do 523.25Hz）",
            "source": "苏州铜器坊 · 2026-11 锻打批次",
            "batch": "BR-1107",
            "spec": "片厚 1.2mm，长 120mm，手工修边",
            "acoustics": {
              "gain": 1,
              "decay": 2.6,
              "bright": 0.9,
              "clarity": 1,
              "partials": [
                1,
                2.01,
                2.72,
                4.16
              ]
            },
            "note": "延音长、亮；最靠左，阿绫开场入场的丝带首先扫到这一片，是全布景主要的偶然碰响热点，同时它本身是甲偶的开场 cue 位。"
          },
          {
            "id": "mat-bronze",
            "name": "青铜铃片",
            "category": "铃片 · 挂点 p2",
            "usedAt": "p2（商音 re 587.33Hz）",
            "source": "临安铸铜作坊 · 旧藏料重铸",
            "batch": "BZ-0930",
            "spec": "片厚 1.5mm，长 124mm",
            "acoustics": {
              "gain": 0.95,
              "decay": 3.1,
              "bright": 0.7,
              "clarity": 0.98,
              "partials": [
                1,
                1.98,
                2.61,
                3.92
              ]
            },
            "note": "音色沉厚、余韵最长；阿绫入场后在左区反复扫奏的商音柱。"
          },
          {
            "id": "mat-bamboo",
            "name": "竹片铃",
            "category": "铃片 · 挂点 p3",
            "usedAt": "p3（角音 mi 659.25Hz）",
            "source": "安吉毛竹 · 三年生竹龄",
            "batch": "ZB-0812",
            "spec": "竹片宽 22mm，长 110mm，炭化处理",
            "acoustics": {
              "gain": 0.8,
              "decay": 0.9,
              "bright": 0.35,
              "clarity": 0.9,
              "partials": [
                1,
                2.4,
                3.6
              ]
            },
            "note": "短音、柔和，适合重旋律戏的中音柱。"
          },
          {
            "id": "mat-cupronickel",
            "name": "白铜铃片（徵位）",
            "category": "铃片 · 挂点 p4",
            "usedAt": "p4（徵音 sol 783.99Hz）",
            "source": "云南白铜 · 手工削片",
            "batch": "CN-1021",
            "spec": "片厚 1.0mm，长 128mm",
            "acoustics": {
              "gain": 1,
              "decay": 2.2,
              "bright": 0.85,
              "clarity": 1.02,
              "partials": [
                1,
                2.02,
                2.78,
                5.1
              ]
            },
            "note": "尾声乙偶小钟的入场信号就挂在这一片上；若唯一软垫垫在此点，强奏清晰度上限约 0.50，低于 cue 采信线 0.55，尾声信号会丢失。"
          },
          {
            "id": "mat-steel",
            "name": "弹簧钢片",
            "category": "铃片 · 挂点 p5",
            "usedAt": "p5（羽音 la 880.0Hz）",
            "source": "旧钟表发条钢 · 回收再锻",
            "batch": "ST-0715",
            "spec": "片厚 0.8mm，长 116mm，淬火",
            "acoustics": {
              "gain": 1.05,
              "decay": 1.8,
              "bright": 1,
              "clarity": 1.05,
              "partials": [
                1,
                2.76,
                5.4,
                8.9
              ]
            },
            "note": "最高最亮，重动作戏里快速扫弦的高频落点。"
          },
          {
            "id": "mat-felt",
            "name": "羊毛毡软垫",
            "category": "软垫 · 全布景唯一配额",
            "usedAt": "导演指定：只能加装在一个挂点（p1–p5 任选其一）",
            "source": "内蒙羊毛毡 · 3mm 厚",
            "batch": "FT-0602",
            "spec": "50mm × 40mm 包覆式垫片，麻绳绑扎",
            "acoustics": {
              "gain": 0.5,
              "decay": 0.45,
              "bright": 0.15,
              "clarity": 1
            },
            "note": "垫后碰响清晰度乘 0.5、延音缩短、摆幅阻尼加大：轻擦误触被消去，用力的规定节拍仍勉强可闻，但 cue 级信号可能低于采信阈值。"
          },
          {
            "id": "mat-silk",
            "name": "真丝缎带",
            "category": "纸偶手部丝带",
            "usedAt": "阿绫：茜红 12mm；小钟：藕紫 12mm",
            "source": "杭州丝绸 · 同缸染色",
            "batch": "SL-1003",
            "spec": "长 420mm，一端缝于偶手竹圈",
            "note": "挥动时带惯性飘摆，是偶然碰响铃片的实际施力物。"
          },
          {
            "id": "mat-paper",
            "name": "泾县宣纸纸偶身",
            "category": "纸偶主体",
            "usedAt": "阿绫、小钟全身双层裱糊",
            "source": "泾县宣纸 · 双层裱糊",
            "batch": "PP-0918",
            "spec": "熟宣，矿物颜料手绘",
            "note": "纸偶动画编辑器中的可重编图层即按此材料分件。"
          },
          {
            "id": "mat-bamboo-frame",
            "name": "竹篾偶骨架",
            "category": "纸偶关节骨架",
            "usedAt": "肩、肘、腰、腿关节",
            "source": "安吉竹篾 · 0.8mm",
            "batch": "BF-0822",
            "spec": "棉线关节，可摆臂与移步",
            "note": "结算中纸偶位移与挥臂由这些关节驱动。"
          },
          {
            "id": "mat-hemp",
            "name": "植物染麻布幕布",
            "category": "布景幕",
            "usedAt": "台口大幕与两侧幕腿",
            "source": "余杭麻布 · 植物染（绛红）",
            "batch": "HP-0511",
            "spec": "幅宽 1.8m，做旧处理",
            "note": "开场时向两侧拉开；结算不依赖幕布。"
          },
          {
            "id": "mat-pine",
            "name": "烘干松木横梁",
            "category": "布景承重",
            "usedAt": "五挂点风铃横梁",
            "source": "东北松 · 烘干料",
            "batch": "PN-0408",
            "spec": "1800mm × 90mm × 60mm",
            "note": "五个挂点等距 160mm；挂点夹可沿梁小幅移动铃片。"
          }
        ],
        "materialReview": {
          "howToCheck": "附件插槽 → 纸偶伴奏的风铃布景 → 材料回看；或直接查阅本文件。试玩页结算报告附带本次实际触发的铃片材料。",
          "handoffExport": "界面「导出材料交接单」会下载含本台账与附件清单的 JSON。"
        }
      },
      "scores": {
        "melody": {
          "format": "wcp-score",
          "version": 2,
          "id": "melody",
          "attachmentId": "wind-chime-puppet",
          "title": "铃谱·序",
          "kind": "melody",
          "style": "重旋律",
          "bpm": 90,
          "startOffset": 1,
          "duration": 15.4,
          "beatWindow": 0.36,
          "sealedUntil": "curtain-open",
          "premise": "以五声音阶十六拍旋律为主线，丝带碰铃即是伴奏。拍子要让观众席逐音听清，错拍、闷音与多余碰响都会计入结算。",
          "scoreNote": "谱面于开场时发给操偶者：每个圆点是一个应被听清的铃片节拍。开场第 0 拍宫音(p1)是阿绫从左场入场的信号；第 14 拍徵音(p4)是尾声小钟从右场进场的信号——这一片若被软垫闷住，尾声将失去入场提示。",
          "beats": [
            {
              "k": 0,
              "chime": "p1",
              "song": "宫",
              "cue": "A",
              "hint": "开场入场信号：阿绫丝带扫响最左宫片"
            },
            {
              "k": 1,
              "chime": "p2",
              "song": "商"
            },
            {
              "k": 2,
              "chime": "p3",
              "song": "角"
            },
            {
              "k": 3,
              "chime": "p2",
              "song": "商"
            },
            {
              "k": 4,
              "chime": "p2",
              "song": "商",
              "hint": "左区旋律回环"
            },
            {
              "k": 5,
              "chime": "p3",
              "song": "角"
            },
            {
              "k": 6,
              "chime": "p4",
              "song": "徵"
            },
            {
              "k": 7,
              "chime": "p3",
              "song": "角"
            },
            {
              "k": 8,
              "chime": "p2",
              "song": "商"
            },
            {
              "k": 9,
              "chime": "p1",
              "song": "宫"
            },
            {
              "k": 10,
              "chime": "p2",
              "song": "商"
            },
            {
              "k": 11,
              "chime": "p3",
              "song": "角"
            },
            {
              "k": 12,
              "chime": "p4",
              "song": "徵"
            },
            {
              "k": 13,
              "chime": "p5",
              "song": "羽"
            },
            {
              "k": 14,
              "chime": "p4",
              "song": "徵",
              "cue": "B",
              "hint": "尾声小钟入场信号，不可被软垫闷掉"
            },
            {
              "k": 15,
              "chime": "p5",
              "song": "羽",
              "hint": "收束"
            }
          ],
          "entrances": [
            {
              "actor": "A",
              "name": "阿绫",
              "side": "left",
              "scheduledBeat": 0,
              "cue": {
                "chime": "p1",
                "beat": 0
              },
              "afterCueWalkSec": 0.95
            },
            {
              "actor": "B",
              "name": "小钟",
              "side": "right",
              "scheduledBeat": 14,
              "cue": {
                "chime": "p4",
                "beat": 14
              },
              "afterCueWalkSec": 0.95
            }
          ],
          "settlementFocus": [
            "观众能听清的旋律节拍数与质量",
            "两位演员是否按 cue 准时过场",
            "丝带偶然碰响造成的误触与误 cue"
          ]
        },
        "action": {
          "format": "wcp-score",
          "version": 2,
          "id": "action",
          "attachmentId": "wind-chime-puppet",
          "title": "丝带逐铃",
          "kind": "action",
          "style": "重动作",
          "bpm": 120,
          "startOffset": 1,
          "duration": 16.2,
          "beatWindow": 0.27,
          "sealedUntil": "curtain-open",
          "premise": "二十四拍快速动作段：操偶者要在横梁前连续挥偶、推移铃片，让丝带逐片扫过铃列。节拍窗更窄，动作与入场必须卡在拍上。",
          "scoreNote": "谱面于开场时发给操偶者：节奏密集，允许移动铃片改变扫掠路线。第 0 拍宫音(p1)是阿绫左场入场信号；第 20 拍徵音(p4)是尾声小钟右场进场信号。快速挥偶最容易在挂点产生意外碰响，软垫只准加在一个挂点。",
          "beats": [
            {
              "k": 0,
              "chime": "p1",
              "song": "宫",
              "cue": "A",
              "hint": "起势兼阿绫入场信号"
            },
            {
              "k": 1,
              "chime": "p1",
              "song": "宫",
              "hint": "双触起势"
            },
            {
              "k": 2,
              "chime": "p2",
              "song": "商"
            },
            {
              "k": 3,
              "chime": "p2",
              "song": "商"
            },
            {
              "k": 4,
              "chime": "p3",
              "song": "角"
            },
            {
              "k": 5,
              "chime": "p3",
              "song": "角"
            },
            {
              "k": 6,
              "chime": "p4",
              "song": "徵"
            },
            {
              "k": 7,
              "chime": "p3",
              "song": "角"
            },
            {
              "k": 8,
              "chime": "p2",
              "song": "商"
            },
            {
              "k": 9,
              "chime": "p1",
              "song": "宫",
              "hint": "横扫回左"
            },
            {
              "k": 10,
              "chime": "p2",
              "song": "商"
            },
            {
              "k": 11,
              "chime": "p3",
              "song": "角"
            },
            {
              "k": 12,
              "chime": "p4",
              "song": "徵"
            },
            {
              "k": 13,
              "chime": "p5",
              "song": "羽",
              "hint": "推片到最右"
            },
            {
              "k": 14,
              "chime": "p4",
              "song": "徵"
            },
            {
              "k": 15,
              "chime": "p3",
              "song": "角"
            },
            {
              "k": 16,
              "chime": "p2",
              "song": "商"
            },
            {
              "k": 17,
              "chime": "p3",
              "song": "角"
            },
            {
              "k": 18,
              "chime": "p4",
              "song": "徵"
            },
            {
              "k": 19,
              "chime": "p5",
              "song": "羽"
            },
            {
              "k": 20,
              "chime": "p4",
              "song": "徵",
              "cue": "B",
              "hint": "尾声小钟入场信号，软垫抉择的关键"
            },
            {
              "k": 21,
              "chime": "p5",
              "song": "羽"
            },
            {
              "k": 22,
              "chime": "p4",
              "song": "徵"
            },
            {
              "k": 23,
              "chime": "p3",
              "song": "角",
              "hint": "收势"
            }
          ],
          "entrances": [
            {
              "actor": "A",
              "name": "阿绫",
              "side": "left",
              "scheduledBeat": 0,
              "cue": {
                "chime": "p1",
                "beat": 0
              },
              "afterCueWalkSec": 0.95
            },
            {
              "actor": "B",
              "name": "小钟",
              "side": "right",
              "scheduledBeat": 20,
              "cue": {
                "chime": "p4",
                "beat": 20
              },
              "afterCueWalkSec": 0.95
            }
          ],
          "settlementFocus": [
            "窄窗内的动作节拍命中",
            "连续挥偶/移片产生的误触",
            "快速段中两位演员的准时入场"
          ]
        }
      },
      "specimen": {
        "format": "wcp-puppet-specimen",
        "formatVersion": 1,
        "id": "opening-melody-aling",
        "title": "《铃谱·序》开场试件 · 阿绫挥丝入场",
        "attachmentId": "wind-chime-puppet",
        "sceneId": "melody",
        "sceneTitle": "铃谱·序",
        "kind": "opening-specimen",
        "padPoint": "p3",
        "duration": 7.533,
        "bpm": 90,
        "startOffset": 1,
        "beatWindow": 0.36,
        "camera": {
          "width": 1000,
          "height": 640
        },
        "keyframeTracks": {
          "A.x": [
            {
              "t": 0,
              "v": 34
            },
            {
              "t": 1,
              "v": 70
            },
            {
              "t": 1.667,
              "v": 230
            },
            {
              "t": 2.333,
              "v": 390
            },
            {
              "t": 3,
              "v": 230
            },
            {
              "t": 3.667,
              "v": 230
            },
            {
              "t": 4.333,
              "v": 390
            },
            {
              "t": 5,
              "v": 550
            },
            {
              "t": 5.667,
              "v": 390
            },
            {
              "t": 6.333,
              "v": 230
            },
            {
              "t": 7,
              "v": 70
            }
          ],
          "A.arm": {
            "interp": "linear",
            "keys": [
              {
                "t": 0,
                "v": -0.18
              },
              {
                "t": 0.82,
                "v": 0.35
              },
              {
                "t": 0.92,
                "v": 0.55
              },
              {
                "t": 1.1,
                "v": 1.7
              },
              {
                "t": 1.16,
                "v": 0.35
              },
              {
                "t": 1.487,
                "v": 0.35
              },
              {
                "t": 1.587,
                "v": 0.55
              },
              {
                "t": 1.767,
                "v": 1.7
              },
              {
                "t": 1.827,
                "v": 0.35
              },
              {
                "t": 2.153,
                "v": 0.35
              },
              {
                "t": 2.253,
                "v": 0.55
              },
              {
                "t": 2.433,
                "v": 1.7
              },
              {
                "t": 2.493,
                "v": 0.35
              },
              {
                "t": 2.82,
                "v": 0.35
              },
              {
                "t": 2.92,
                "v": 0.55
              },
              {
                "t": 3.1,
                "v": 1.7
              },
              {
                "t": 3.16,
                "v": 0.35
              },
              {
                "t": 3.487,
                "v": 0.35
              },
              {
                "t": 3.587,
                "v": 0.55
              },
              {
                "t": 3.767,
                "v": 1.7
              },
              {
                "t": 3.827,
                "v": 0.35
              },
              {
                "t": 4.153,
                "v": 0.35
              },
              {
                "t": 4.253,
                "v": 0.55
              },
              {
                "t": 4.433,
                "v": 1.7
              },
              {
                "t": 4.493,
                "v": 0.35
              },
              {
                "t": 4.82,
                "v": 0.35
              },
              {
                "t": 4.92,
                "v": 0.55
              },
              {
                "t": 5.1,
                "v": 1.7
              },
              {
                "t": 5.16,
                "v": 0.35
              },
              {
                "t": 5.487,
                "v": 0.35
              },
              {
                "t": 5.587,
                "v": 0.55
              },
              {
                "t": 5.767,
                "v": 1.7
              },
              {
                "t": 5.827,
                "v": 0.35
              },
              {
                "t": 6.153,
                "v": 0.35
              },
              {
                "t": 6.253,
                "v": 0.55
              },
              {
                "t": 6.433,
                "v": 1.7
              },
              {
                "t": 6.493,
                "v": 0.35
              },
              {
                "t": 6.82,
                "v": 0.35
              },
              {
                "t": 6.92,
                "v": 0.55
              },
              {
                "t": 7.1,
                "v": 1.7
              },
              {
                "t": 7.16,
                "v": 0.35
              },
              {
                "t": 7.487,
                "v": 0.35
              }
            ]
          },
          "B.x": [
            {
              "t": 0,
              "v": 966
            }
          ],
          "B.arm": {
            "interp": "linear",
            "keys": [
              {
                "t": 0,
                "v": 0.18
              }
            ]
          },
          "chime.p1.a": [
            {
              "t": 0,
              "v": 0
            },
            {
              "t": 1,
              "v": 0
            },
            {
              "t": 7,
              "v": 0
            }
          ],
          "chime.p2.a": [
            {
              "t": 0,
              "v": 0
            },
            {
              "t": 1.667,
              "v": 0
            },
            {
              "t": 3,
              "v": 0
            },
            {
              "t": 3.667,
              "v": 0
            },
            {
              "t": 6.333,
              "v": 0
            }
          ],
          "chime.p3.a": [
            {
              "t": 0,
              "v": 0
            },
            {
              "t": 2.333,
              "v": 0
            },
            {
              "t": 4.333,
              "v": 0
            },
            {
              "t": 5.667,
              "v": 0
            }
          ],
          "chime.p4.a": [
            {
              "t": 0,
              "v": 0
            },
            {
              "t": 5,
              "v": 0
            }
          ],
          "chime.p5.a": [
            {
              "t": 0,
              "v": 0
            }
          ]
        },
        "cueMarkers": [
          {
            "k": 0,
            "t": 1,
            "chime": "p1",
            "song": "宫",
            "cue": "A",
            "hint": "开场入场信号：阿绫丝带扫响最左宫片"
          },
          {
            "k": 1,
            "t": 1.667,
            "chime": "p2",
            "song": "商",
            "cue": null,
            "hint": null
          },
          {
            "k": 2,
            "t": 2.333,
            "chime": "p3",
            "song": "角",
            "cue": null,
            "hint": null
          },
          {
            "k": 3,
            "t": 3,
            "chime": "p2",
            "song": "商",
            "cue": null,
            "hint": null
          },
          {
            "k": 4,
            "t": 3.667,
            "chime": "p2",
            "song": "商",
            "cue": null,
            "hint": "左区旋律回环"
          },
          {
            "k": 5,
            "t": 4.333,
            "chime": "p3",
            "song": "角",
            "cue": null,
            "hint": null
          },
          {
            "k": 6,
            "t": 5,
            "chime": "p4",
            "song": "徵",
            "cue": null,
            "hint": null
          },
          {
            "k": 7,
            "t": 5.667,
            "chime": "p3",
            "song": "角",
            "cue": null,
            "hint": null
          },
          {
            "k": 8,
            "t": 6.333,
            "chime": "p2",
            "song": "商",
            "cue": null,
            "hint": null
          },
          {
            "k": 9,
            "t": 7,
            "chime": "p1",
            "song": "宫",
            "cue": null,
            "hint": null
          }
        ],
        "entrances": [
          {
            "actor": "A",
            "name": "阿绫",
            "side": "left",
            "scheduledBeat": 0,
            "cue": {
              "chime": "p1",
              "beat": 0
            },
            "afterCueWalkSec": 0.95
          },
          {
            "actor": "B",
            "name": "小钟",
            "side": "right",
            "scheduledBeat": 14,
            "cue": {
              "chime": "p4",
              "beat": 14
            },
            "afterCueWalkSec": 0.95
          }
        ],
        "editorHints": [
          "A.x / A.arm 为阿绫位移与挥臂轨道；B.x / B.arm 为小钟（开场段尚在翼侧）。",
          "chime.p1..p5.a 为铃片角轨道（本试件保持竖直，可改成摆铃关键帧）。",
          "在编辑器画布上直接拖动纸偶或铃片即可追加关键帧；预览走同一物理、碰撞与结算管线。",
          "保存后可下载 .specimen.json、收入浏览器试件库，或直接送试玩页载入。"
        ]
      },
      "reference": {
        "format": "wcp-reference-capture",
        "formatVersion": 1,
        "attachmentId": "wind-chime-puppet",
        "title": "纸偶伴奏的风铃布景 · 另行采集参照",
        "description": "由独立采集器 tools/collect-reference.js 使用与浏览器相同的 WCP_CORE 内核，对重旋律《铃谱·序》与重动作《丝带逐铃》的脚本化编排进行固定步长采集；主运行采用导演选定的 p3 羊毛毡软垫配置，另附五个挂点与撤垫的同轨对照实验。",
        "collector": {
          "script": "tools/collect-reference.js",
          "coreVersion": 1,
          "canonicalization": "wcp-canonical-v1（对象键排序、无空白）",
          "hashAlgorithm": "sha256",
          "fixedDt": 0.008333333333333333,
          "randomSource": "none"
        },
        "mainPadPoint": "p3",
        "sealed": true,
        "revealPolicy": "UI 默认封存；揭晓时先校验 checksum，通过后展示结算与软垫对照，并可用其中 tracks 复演。",
        "runs": {
          "melody": {
            "sceneId": "melody",
            "sceneTitle": "铃谱·序",
            "kind": "melody",
            "style": "重旋律",
            "bpm": 90,
            "startOffset": 1,
            "duration": 15.4,
            "beatWindow": 0.36,
            "mainPadPoint": "p3",
            "deterministic": true,
            "fixedDt": 0.008333333333333333,
            "steps": 1848,
            "tracks": {
              "A.x": [
                {
                  "t": 0,
                  "v": 34
                },
                {
                  "t": 1,
                  "v": 70
                },
                {
                  "t": 1.667,
                  "v": 230
                },
                {
                  "t": 2.333,
                  "v": 390
                },
                {
                  "t": 3,
                  "v": 230
                },
                {
                  "t": 3.667,
                  "v": 230
                },
                {
                  "t": 4.333,
                  "v": 390
                },
                {
                  "t": 5,
                  "v": 550
                },
                {
                  "t": 5.667,
                  "v": 390
                },
                {
                  "t": 6.333,
                  "v": 230
                },
                {
                  "t": 7,
                  "v": 70
                },
                {
                  "t": 7.667,
                  "v": 230
                },
                {
                  "t": 8.333,
                  "v": 390
                },
                {
                  "t": 9,
                  "v": 550
                },
                {
                  "t": 9.667,
                  "v": 710
                },
                {
                  "t": 10.333,
                  "v": 550
                },
                {
                  "t": 11,
                  "v": 710
                }
              ],
              "A.arm": {
                "interp": "linear",
                "keys": [
                  {
                    "t": 0,
                    "v": -0.18
                  },
                  {
                    "t": 0.82,
                    "v": 0.35
                  },
                  {
                    "t": 0.92,
                    "v": 0.55
                  },
                  {
                    "t": 1.1,
                    "v": 1.7
                  },
                  {
                    "t": 1.16,
                    "v": 0.35
                  },
                  {
                    "t": 1.487,
                    "v": 0.35
                  },
                  {
                    "t": 1.587,
                    "v": 0.55
                  },
                  {
                    "t": 1.767,
                    "v": 1.7
                  },
                  {
                    "t": 1.827,
                    "v": 0.35
                  },
                  {
                    "t": 2.153,
                    "v": 0.35
                  },
                  {
                    "t": 2.253,
                    "v": 0.55
                  },
                  {
                    "t": 2.433,
                    "v": 1.7
                  },
                  {
                    "t": 2.493,
                    "v": 0.35
                  },
                  {
                    "t": 2.82,
                    "v": 0.35
                  },
                  {
                    "t": 2.92,
                    "v": 0.55
                  },
                  {
                    "t": 3.1,
                    "v": 1.7
                  },
                  {
                    "t": 3.16,
                    "v": 0.35
                  },
                  {
                    "t": 3.487,
                    "v": 0.35
                  },
                  {
                    "t": 3.587,
                    "v": 0.55
                  },
                  {
                    "t": 3.767,
                    "v": 1.7
                  },
                  {
                    "t": 3.827,
                    "v": 0.35
                  },
                  {
                    "t": 4.153,
                    "v": 0.35
                  },
                  {
                    "t": 4.253,
                    "v": 0.55
                  },
                  {
                    "t": 4.433,
                    "v": 1.7
                  },
                  {
                    "t": 4.493,
                    "v": 0.35
                  },
                  {
                    "t": 4.82,
                    "v": 0.35
                  },
                  {
                    "t": 4.92,
                    "v": 0.55
                  },
                  {
                    "t": 5.1,
                    "v": 1.7
                  },
                  {
                    "t": 5.16,
                    "v": 0.35
                  },
                  {
                    "t": 5.487,
                    "v": 0.35
                  },
                  {
                    "t": 5.587,
                    "v": 0.55
                  },
                  {
                    "t": 5.767,
                    "v": 1.7
                  },
                  {
                    "t": 5.827,
                    "v": 0.35
                  },
                  {
                    "t": 6.153,
                    "v": 0.35
                  },
                  {
                    "t": 6.253,
                    "v": 0.55
                  },
                  {
                    "t": 6.433,
                    "v": 1.7
                  },
                  {
                    "t": 6.493,
                    "v": 0.35
                  },
                  {
                    "t": 6.82,
                    "v": 0.35
                  },
                  {
                    "t": 6.92,
                    "v": 0.55
                  },
                  {
                    "t": 7.1,
                    "v": 1.7
                  },
                  {
                    "t": 7.16,
                    "v": 0.35
                  },
                  {
                    "t": 7.487,
                    "v": 0.35
                  },
                  {
                    "t": 7.587,
                    "v": 0.55
                  },
                  {
                    "t": 7.767,
                    "v": 1.7
                  },
                  {
                    "t": 7.827,
                    "v": 0.35
                  },
                  {
                    "t": 8.153,
                    "v": 0.35
                  },
                  {
                    "t": 8.253,
                    "v": 0.55
                  },
                  {
                    "t": 8.433,
                    "v": 1.7
                  },
                  {
                    "t": 8.493,
                    "v": 0.35
                  },
                  {
                    "t": 8.82,
                    "v": 0.35
                  },
                  {
                    "t": 8.92,
                    "v": 0.55
                  },
                  {
                    "t": 9.1,
                    "v": 1.7
                  },
                  {
                    "t": 9.16,
                    "v": 0.35
                  },
                  {
                    "t": 9.487,
                    "v": 0.35
                  },
                  {
                    "t": 9.587,
                    "v": 0.55
                  },
                  {
                    "t": 9.767,
                    "v": 1.7
                  },
                  {
                    "t": 9.827,
                    "v": 0.35
                  },
                  {
                    "t": 10.153,
                    "v": 0.35
                  },
                  {
                    "t": 10.253,
                    "v": 0.55
                  },
                  {
                    "t": 10.433,
                    "v": 1.7
                  },
                  {
                    "t": 10.493,
                    "v": 0.35
                  },
                  {
                    "t": 10.82,
                    "v": 0.35
                  },
                  {
                    "t": 10.92,
                    "v": 0.55
                  },
                  {
                    "t": 11.1,
                    "v": 1.7
                  },
                  {
                    "t": 11.16,
                    "v": 0.35
                  }
                ]
              },
              "B.x": [
                {
                  "t": 0,
                  "v": 966
                },
                {
                  "t": 9.633,
                  "v": 966
                },
                {
                  "t": 12.233,
                  "v": 738
                },
                {
                  "t": 15.4,
                  "v": 738
                }
              ],
              "B.arm": {
                "interp": "linear",
                "keys": [
                  {
                    "t": 0,
                    "v": 0.18
                  }
                ]
              },
              "chime.p1.a": [
                {
                  "t": 0,
                  "v": 0
                },
                {
                  "t": 1,
                  "v": 0
                },
                {
                  "t": 7,
                  "v": 0
                }
              ],
              "chime.p2.a": [
                {
                  "t": 0,
                  "v": 0
                },
                {
                  "t": 1.667,
                  "v": 0
                },
                {
                  "t": 3,
                  "v": 0
                },
                {
                  "t": 3.667,
                  "v": 0
                },
                {
                  "t": 6.333,
                  "v": 0
                },
                {
                  "t": 7.667,
                  "v": 0
                }
              ],
              "chime.p3.a": [
                {
                  "t": 0,
                  "v": 0
                },
                {
                  "t": 2.333,
                  "v": 0
                },
                {
                  "t": 4.333,
                  "v": 0
                },
                {
                  "t": 5.667,
                  "v": 0
                },
                {
                  "t": 8.333,
                  "v": 0
                }
              ],
              "chime.p4.a": [
                {
                  "t": 0,
                  "v": 0
                },
                {
                  "t": 5,
                  "v": 0
                },
                {
                  "t": 9,
                  "v": 0
                },
                {
                  "t": 10.333,
                  "v": 0
                }
              ],
              "chime.p5.a": [
                {
                  "t": 0,
                  "v": 0
                },
                {
                  "t": 9.667,
                  "v": 0
                },
                {
                  "t": 11,
                  "v": 0
                }
              ]
            },
            "crossings": [
              {
                "actor": "A",
                "t": 1.258
              },
              {
                "actor": "B",
                "t": 10.717
              }
            ],
            "events": [
              {
                "id": "e1-1008",
                "t": 1.008,
                "chime": "p1",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 678
                }
              },
              {
                "id": "e2-1683",
                "t": 1.683,
                "chime": "p2",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 681
                }
              },
              {
                "id": "e3-2342",
                "t": 2.342,
                "chime": "p3",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 681
                }
              },
              {
                "id": "e4-3008",
                "t": 3.008,
                "chime": "p2",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 673
                }
              },
              {
                "id": "e5-3683",
                "t": 3.683,
                "chime": "p2",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 681
                }
              },
              {
                "id": "e6-4342",
                "t": 4.342,
                "chime": "p3",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 681
                }
              },
              {
                "id": "e7-5008",
                "t": 5.008,
                "chime": "p4",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 682
                }
              },
              {
                "id": "e8-5683",
                "t": 5.683,
                "chime": "p3",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 673
                }
              },
              {
                "id": "e9-6342",
                "t": 6.342,
                "chime": "p2",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 673
                }
              },
              {
                "id": "e10-7008",
                "t": 7.008,
                "chime": "p1",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 673
                }
              },
              {
                "id": "e11-7683",
                "t": 7.683,
                "chime": "p2",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 681
                }
              },
              {
                "id": "e12-8342",
                "t": 8.342,
                "chime": "p3",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 681
                }
              },
              {
                "id": "e13-9008",
                "t": 9.008,
                "chime": "p4",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 682
                }
              },
              {
                "id": "e14-9683",
                "t": 9.683,
                "chime": "p5",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 673
                }
              },
              {
                "id": "e15-10342",
                "t": 10.342,
                "chime": "p4",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 673
                }
              },
              {
                "id": "e16-11008",
                "t": 11.008,
                "chime": "p5",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 682
                }
              }
            ],
            "report": {
              "kind": "settlement",
              "sceneId": "melody",
              "sceneTitle": "铃谱·序",
              "padPoint": "p3",
              "duration": 15.4,
              "windowSec": 0.36,
              "beats": [
                {
                  "k": 0,
                  "t": 1,
                  "chime": "p1",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e1-1008",
                  "credit": 0.99
                },
                {
                  "k": 1,
                  "t": 1.667,
                  "chime": "p2",
                  "status": "clear",
                  "clarity": 0.98,
                  "dt": 0.016,
                  "eventId": "e2-1683",
                  "credit": 0.9603999999999999
                },
                {
                  "k": 2,
                  "t": 2.333,
                  "chime": "p3",
                  "status": "clear",
                  "clarity": 0.45,
                  "dt": 0.009,
                  "eventId": "e3-2342",
                  "credit": 0.4449375000000001
                },
                {
                  "k": 3,
                  "t": 3,
                  "chime": "p2",
                  "status": "clear",
                  "clarity": 0.98,
                  "dt": 0.008,
                  "eventId": "e4-3008",
                  "credit": 0.9702
                },
                {
                  "k": 4,
                  "t": 3.667,
                  "chime": "p2",
                  "status": "clear",
                  "clarity": 0.98,
                  "dt": 0.016,
                  "eventId": "e5-3683",
                  "credit": 0.9603999999999999
                },
                {
                  "k": 5,
                  "t": 4.333,
                  "chime": "p3",
                  "status": "clear",
                  "clarity": 0.45,
                  "dt": 0.009,
                  "eventId": "e6-4342",
                  "credit": 0.4449375000000003
                },
                {
                  "k": 6,
                  "t": 5,
                  "chime": "p4",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e7-5008",
                  "credit": 0.99
                },
                {
                  "k": 7,
                  "t": 5.667,
                  "chime": "p3",
                  "status": "clear",
                  "clarity": 0.45,
                  "dt": 0.016,
                  "eventId": "e8-5683",
                  "credit": 0.441
                },
                {
                  "k": 8,
                  "t": 6.333,
                  "chime": "p2",
                  "status": "clear",
                  "clarity": 0.98,
                  "dt": 0.009,
                  "eventId": "e9-6342",
                  "credit": 0.9689750000000007
                },
                {
                  "k": 9,
                  "t": 7,
                  "chime": "p1",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e10-7008",
                  "credit": 0.99
                },
                {
                  "k": 10,
                  "t": 7.667,
                  "chime": "p2",
                  "status": "clear",
                  "clarity": 0.98,
                  "dt": 0.016,
                  "eventId": "e11-7683",
                  "credit": 0.9603999999999999
                },
                {
                  "k": 11,
                  "t": 8.333,
                  "chime": "p3",
                  "status": "clear",
                  "clarity": 0.45,
                  "dt": 0.009,
                  "eventId": "e12-8342",
                  "credit": 0.4449374999999998
                },
                {
                  "k": 12,
                  "t": 9,
                  "chime": "p4",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e13-9008",
                  "credit": 0.9900000000000011
                },
                {
                  "k": 13,
                  "t": 9.667,
                  "chime": "p5",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.016,
                  "eventId": "e14-9683",
                  "credit": 0.98
                },
                {
                  "k": 14,
                  "t": 10.333,
                  "chime": "p4",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.009,
                  "eventId": "e15-10342",
                  "credit": 0.9887499999999996
                },
                {
                  "k": 15,
                  "t": 11,
                  "chime": "p5",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e16-11008",
                  "credit": 0.9900000000000011
                }
              ],
              "clearBeats": 16,
              "totalBeats": 16,
              "beatScore": 84,
              "accidental": [],
              "audibleAccidentalCount": 0,
              "muffled": [],
              "muffledCount": 0,
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "side": "left",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "expectedCrossT": 1,
                  "cue": {
                    "t": 1.008,
                    "kind": "direct",
                    "clarity": 1,
                    "eventId": "e1-1008"
                  },
                  "falseCue": null,
                  "crossT": 1.258,
                  "crossDelta": 0.258,
                  "status": "ontime",
                  "reason": "cue-ok"
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "side": "right",
                  "cueChime": "p4",
                  "cueBeat": 14,
                  "cueTime": 10.333,
                  "expectedCrossT": 10.333,
                  "cue": {
                    "t": 10.342,
                    "kind": "direct",
                    "clarity": 1,
                    "eventId": "e15-10342"
                  },
                  "falseCue": null,
                  "crossT": 10.717,
                  "crossDelta": 0.384,
                  "status": "ontime",
                  "reason": "cue-ok"
                }
              ],
              "falseCues": [],
              "echoTrails": [
                {
                  "eventId": "e13-9008",
                  "chime": "p4",
                  "t": 9.008,
                  "actor": "B",
                  "cueTime": 10.333,
                  "overlap": 0.15
                },
                {
                  "eventId": "e14-9683",
                  "chime": "p5",
                  "t": 9.683,
                  "actor": "B",
                  "cueTime": 10.333,
                  "overlap": 0.61
                }
              ],
              "echoOverlapCount": 2,
              "score": 100,
              "grade": "满堂彩",
              "headline": "节拍听清、演员准时，风铃与纸偶合成一台好戏。",
              "flags": [],
              "padAnalysis": {
                "padPoint": "p3",
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": {
                "score": 100,
                "grade": "满堂彩",
                "clearBeats": 16,
                "totalBeats": 16,
                "audibleAccidentalCount": 0,
                "entrances": [
                  {
                    "actor": "A",
                    "status": "ontime",
                    "crossT": 1.258,
                    "cue": {
                      "t": 1.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e1-1008"
                    }
                  },
                  {
                    "actor": "B",
                    "status": "ontime",
                    "crossT": 10.717,
                    "cue": {
                      "t": 10.342,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e15-10342"
                    }
                  }
                ],
                "falseCues": []
              },
              "eventCount": 16
            }
          },
          "action": {
            "sceneId": "action",
            "sceneTitle": "丝带逐铃",
            "kind": "action",
            "style": "重动作",
            "bpm": 120,
            "startOffset": 1,
            "duration": 16.2,
            "beatWindow": 0.27,
            "mainPadPoint": "p3",
            "deterministic": true,
            "fixedDt": 0.008333333333333333,
            "steps": 1944,
            "tracks": {
              "A.x": [
                {
                  "t": 0,
                  "v": 34
                },
                {
                  "t": 1,
                  "v": 70
                },
                {
                  "t": 1.5,
                  "v": 70
                },
                {
                  "t": 2,
                  "v": 230
                },
                {
                  "t": 2.5,
                  "v": 230
                },
                {
                  "t": 3,
                  "v": 390
                },
                {
                  "t": 3.5,
                  "v": 390
                },
                {
                  "t": 4,
                  "v": 550
                },
                {
                  "t": 4.5,
                  "v": 390
                },
                {
                  "t": 5,
                  "v": 230
                },
                {
                  "t": 5.5,
                  "v": 70
                },
                {
                  "t": 6,
                  "v": 230
                },
                {
                  "t": 6.5,
                  "v": 390
                },
                {
                  "t": 7,
                  "v": 550
                },
                {
                  "t": 7.5,
                  "v": 710
                },
                {
                  "t": 8,
                  "v": 550
                },
                {
                  "t": 8.5,
                  "v": 390
                },
                {
                  "t": 9,
                  "v": 230
                },
                {
                  "t": 9.5,
                  "v": 390
                },
                {
                  "t": 10,
                  "v": 550
                },
                {
                  "t": 10.5,
                  "v": 710
                },
                {
                  "t": 11,
                  "v": 550
                },
                {
                  "t": 11.5,
                  "v": 710
                },
                {
                  "t": 12,
                  "v": 550
                },
                {
                  "t": 12.5,
                  "v": 390
                }
              ],
              "A.arm": {
                "interp": "linear",
                "keys": [
                  {
                    "t": 0,
                    "v": -0.18
                  },
                  {
                    "t": 0.82,
                    "v": 0.35
                  },
                  {
                    "t": 0.92,
                    "v": 0.55
                  },
                  {
                    "t": 1.1,
                    "v": 1.7
                  },
                  {
                    "t": 1.16,
                    "v": 0.35
                  },
                  {
                    "t": 1.32,
                    "v": 0.35
                  },
                  {
                    "t": 1.42,
                    "v": 0.55
                  },
                  {
                    "t": 1.6,
                    "v": 1.7
                  },
                  {
                    "t": 1.66,
                    "v": 0.35
                  },
                  {
                    "t": 1.82,
                    "v": 0.35
                  },
                  {
                    "t": 1.92,
                    "v": 0.55
                  },
                  {
                    "t": 2.1,
                    "v": 1.7
                  },
                  {
                    "t": 2.16,
                    "v": 0.35
                  },
                  {
                    "t": 2.32,
                    "v": 0.35
                  },
                  {
                    "t": 2.42,
                    "v": 0.55
                  },
                  {
                    "t": 2.6,
                    "v": 1.7
                  },
                  {
                    "t": 2.66,
                    "v": 0.35
                  },
                  {
                    "t": 2.82,
                    "v": 0.35
                  },
                  {
                    "t": 2.92,
                    "v": 0.55
                  },
                  {
                    "t": 3.1,
                    "v": 1.7
                  },
                  {
                    "t": 3.16,
                    "v": 0.35
                  },
                  {
                    "t": 3.32,
                    "v": 0.35
                  },
                  {
                    "t": 3.42,
                    "v": 0.55
                  },
                  {
                    "t": 3.6,
                    "v": 1.7
                  },
                  {
                    "t": 3.66,
                    "v": 0.35
                  },
                  {
                    "t": 3.82,
                    "v": 0.35
                  },
                  {
                    "t": 3.92,
                    "v": 0.55
                  },
                  {
                    "t": 4.1,
                    "v": 1.7
                  },
                  {
                    "t": 4.16,
                    "v": 0.35
                  },
                  {
                    "t": 4.32,
                    "v": 0.35
                  },
                  {
                    "t": 4.42,
                    "v": 0.55
                  },
                  {
                    "t": 4.6,
                    "v": 1.7
                  },
                  {
                    "t": 4.66,
                    "v": 0.35
                  },
                  {
                    "t": 4.82,
                    "v": 0.35
                  },
                  {
                    "t": 4.92,
                    "v": 0.55
                  },
                  {
                    "t": 5.1,
                    "v": 1.7
                  },
                  {
                    "t": 5.16,
                    "v": 0.35
                  },
                  {
                    "t": 5.32,
                    "v": 0.35
                  },
                  {
                    "t": 5.42,
                    "v": 0.55
                  },
                  {
                    "t": 5.6,
                    "v": 1.7
                  },
                  {
                    "t": 5.66,
                    "v": 0.35
                  },
                  {
                    "t": 5.82,
                    "v": 0.35
                  },
                  {
                    "t": 5.92,
                    "v": 0.55
                  },
                  {
                    "t": 6.1,
                    "v": 1.7
                  },
                  {
                    "t": 6.16,
                    "v": 0.35
                  },
                  {
                    "t": 6.32,
                    "v": 0.35
                  },
                  {
                    "t": 6.42,
                    "v": 0.55
                  },
                  {
                    "t": 6.6,
                    "v": 1.7
                  },
                  {
                    "t": 6.66,
                    "v": 0.35
                  },
                  {
                    "t": 6.82,
                    "v": 0.35
                  },
                  {
                    "t": 6.92,
                    "v": 0.55
                  },
                  {
                    "t": 7.1,
                    "v": 1.7
                  },
                  {
                    "t": 7.16,
                    "v": 0.35
                  },
                  {
                    "t": 7.32,
                    "v": 0.35
                  },
                  {
                    "t": 7.42,
                    "v": 0.55
                  },
                  {
                    "t": 7.6,
                    "v": 1.7
                  },
                  {
                    "t": 7.66,
                    "v": 0.35
                  },
                  {
                    "t": 7.82,
                    "v": 0.35
                  },
                  {
                    "t": 7.92,
                    "v": 0.55
                  },
                  {
                    "t": 8.1,
                    "v": 1.7
                  },
                  {
                    "t": 8.16,
                    "v": 0.35
                  },
                  {
                    "t": 8.32,
                    "v": 0.35
                  },
                  {
                    "t": 8.42,
                    "v": 0.55
                  },
                  {
                    "t": 8.6,
                    "v": 1.7
                  },
                  {
                    "t": 8.66,
                    "v": 0.35
                  },
                  {
                    "t": 8.82,
                    "v": 0.35
                  },
                  {
                    "t": 8.92,
                    "v": 0.55
                  },
                  {
                    "t": 9.1,
                    "v": 1.7
                  },
                  {
                    "t": 9.16,
                    "v": 0.35
                  },
                  {
                    "t": 9.32,
                    "v": 0.35
                  },
                  {
                    "t": 9.42,
                    "v": 0.55
                  },
                  {
                    "t": 9.6,
                    "v": 1.7
                  },
                  {
                    "t": 9.66,
                    "v": 0.35
                  },
                  {
                    "t": 9.82,
                    "v": 0.35
                  },
                  {
                    "t": 9.92,
                    "v": 0.55
                  },
                  {
                    "t": 10.1,
                    "v": 1.7
                  },
                  {
                    "t": 10.16,
                    "v": 0.35
                  },
                  {
                    "t": 10.32,
                    "v": 0.35
                  },
                  {
                    "t": 10.42,
                    "v": 0.55
                  },
                  {
                    "t": 10.6,
                    "v": 1.7
                  },
                  {
                    "t": 10.66,
                    "v": 0.35
                  },
                  {
                    "t": 10.82,
                    "v": 0.35
                  },
                  {
                    "t": 10.92,
                    "v": 0.55
                  },
                  {
                    "t": 11.1,
                    "v": 1.7
                  },
                  {
                    "t": 11.16,
                    "v": 0.35
                  },
                  {
                    "t": 11.32,
                    "v": 0.35
                  },
                  {
                    "t": 11.42,
                    "v": 0.55
                  },
                  {
                    "t": 11.6,
                    "v": 1.7
                  },
                  {
                    "t": 11.66,
                    "v": 0.35
                  },
                  {
                    "t": 11.82,
                    "v": 0.35
                  },
                  {
                    "t": 11.92,
                    "v": 0.55
                  },
                  {
                    "t": 12.1,
                    "v": 1.7
                  },
                  {
                    "t": 12.16,
                    "v": 0.35
                  },
                  {
                    "t": 12.32,
                    "v": 0.35
                  },
                  {
                    "t": 12.42,
                    "v": 0.55
                  },
                  {
                    "t": 12.6,
                    "v": 1.7
                  },
                  {
                    "t": 12.66,
                    "v": 0.35
                  }
                ]
              },
              "B.x": [
                {
                  "t": 0,
                  "v": 966
                },
                {
                  "t": 10.3,
                  "v": 966
                },
                {
                  "t": 12.9,
                  "v": 738
                },
                {
                  "t": 16.2,
                  "v": 738
                }
              ],
              "B.arm": {
                "interp": "linear",
                "keys": [
                  {
                    "t": 0,
                    "v": 0.18
                  }
                ]
              },
              "chime.p1.a": [
                {
                  "t": 0,
                  "v": 0
                },
                {
                  "t": 1,
                  "v": 0
                },
                {
                  "t": 1.5,
                  "v": 0
                },
                {
                  "t": 5.5,
                  "v": 0
                }
              ],
              "chime.p2.a": [
                {
                  "t": 0,
                  "v": 0
                },
                {
                  "t": 2,
                  "v": 0
                },
                {
                  "t": 2.5,
                  "v": 0
                },
                {
                  "t": 5,
                  "v": 0
                },
                {
                  "t": 6,
                  "v": 0
                },
                {
                  "t": 9,
                  "v": 0
                }
              ],
              "chime.p3.a": [
                {
                  "t": 0,
                  "v": 0
                },
                {
                  "t": 3,
                  "v": 0
                },
                {
                  "t": 3.5,
                  "v": 0
                },
                {
                  "t": 4.5,
                  "v": 0
                },
                {
                  "t": 6.5,
                  "v": 0
                },
                {
                  "t": 8.5,
                  "v": 0
                },
                {
                  "t": 9.5,
                  "v": 0
                },
                {
                  "t": 12.5,
                  "v": 0
                }
              ],
              "chime.p4.a": [
                {
                  "t": 0,
                  "v": 0
                },
                {
                  "t": 4,
                  "v": 0
                },
                {
                  "t": 7,
                  "v": 0
                },
                {
                  "t": 8,
                  "v": 0
                },
                {
                  "t": 10,
                  "v": 0
                },
                {
                  "t": 11,
                  "v": 0
                },
                {
                  "t": 12,
                  "v": 0
                }
              ],
              "chime.p5.a": [
                {
                  "t": 0,
                  "v": 0
                },
                {
                  "t": 7.5,
                  "v": 0
                },
                {
                  "t": 10.5,
                  "v": 0
                },
                {
                  "t": 11.5,
                  "v": 0
                }
              ]
            },
            "crossings": [
              {
                "actor": "A",
                "t": 1.692
              },
              {
                "actor": "B",
                "t": 11.383
              }
            ],
            "events": [
              {
                "id": "e1-1008",
                "t": 1.008,
                "chime": "p1",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 678
                }
              },
              {
                "id": "e2-1508",
                "t": 1.508,
                "chime": "p1",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 677
                }
              },
              {
                "id": "e3-2008",
                "t": 2.008,
                "chime": "p2",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 685
                }
              },
              {
                "id": "e4-2508",
                "t": 2.508,
                "chime": "p2",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 677
                }
              },
              {
                "id": "e5-3008",
                "t": 3.008,
                "chime": "p3",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 685
                }
              },
              {
                "id": "e6-3508",
                "t": 3.508,
                "chime": "p3",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 677
                }
              },
              {
                "id": "e7-4008",
                "t": 4.008,
                "chime": "p4",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 685
                }
              },
              {
                "id": "e8-4508",
                "t": 4.508,
                "chime": "p3",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 669
                }
              },
              {
                "id": "e9-5008",
                "t": 5.008,
                "chime": "p2",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 669
                }
              },
              {
                "id": "e10-5508",
                "t": 5.508,
                "chime": "p1",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 669
                }
              },
              {
                "id": "e11-6008",
                "t": 6.008,
                "chime": "p2",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 685
                }
              },
              {
                "id": "e12-6508",
                "t": 6.508,
                "chime": "p3",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 685
                }
              },
              {
                "id": "e13-7008",
                "t": 7.008,
                "chime": "p4",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 685
                }
              },
              {
                "id": "e14-7508",
                "t": 7.508,
                "chime": "p5",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 685
                }
              },
              {
                "id": "e15-8008",
                "t": 8.008,
                "chime": "p4",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 669
                }
              },
              {
                "id": "e16-8508",
                "t": 8.508,
                "chime": "p3",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 669
                }
              },
              {
                "id": "e17-9008",
                "t": 9.008,
                "chime": "p2",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 669
                }
              },
              {
                "id": "e18-9508",
                "t": 9.508,
                "chime": "p3",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 685
                }
              },
              {
                "id": "e19-10008",
                "t": 10.008,
                "chime": "p4",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 685
                }
              },
              {
                "id": "e20-10508",
                "t": 10.508,
                "chime": "p5",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 685
                }
              },
              {
                "id": "e21-11008",
                "t": 11.008,
                "chime": "p4",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 669
                }
              },
              {
                "id": "e22-11508",
                "t": 11.508,
                "chime": "p5",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 685
                }
              },
              {
                "id": "e23-12008",
                "t": 12.008,
                "chime": "p4",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 669
                }
              },
              {
                "id": "e24-12508",
                "t": 12.508,
                "chime": "p3",
                "strength": 1,
                "via": "ribbon",
                "puppet": "A",
                "contact": {
                  "node": 0,
                  "speed": 669
                }
              }
            ],
            "report": {
              "kind": "settlement",
              "sceneId": "action",
              "sceneTitle": "丝带逐铃",
              "padPoint": "p3",
              "duration": 16.2,
              "windowSec": 0.27,
              "beats": [
                {
                  "k": 0,
                  "t": 1,
                  "chime": "p1",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e1-1008",
                  "credit": 0.9866666666666667
                },
                {
                  "k": 1,
                  "t": 1.5,
                  "chime": "p1",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e2-1508",
                  "credit": 0.9866666666666667
                },
                {
                  "k": 2,
                  "t": 2,
                  "chime": "p2",
                  "status": "clear",
                  "clarity": 0.98,
                  "dt": 0.008,
                  "eventId": "e3-2008",
                  "credit": 0.9669333333333333
                },
                {
                  "k": 3,
                  "t": 2.5,
                  "chime": "p2",
                  "status": "clear",
                  "clarity": 0.98,
                  "dt": 0.008,
                  "eventId": "e4-2508",
                  "credit": 0.9669333333333333
                },
                {
                  "k": 4,
                  "t": 3,
                  "chime": "p3",
                  "status": "clear",
                  "clarity": 0.45,
                  "dt": 0.008,
                  "eventId": "e5-3008",
                  "credit": 0.444
                },
                {
                  "k": 5,
                  "t": 3.5,
                  "chime": "p3",
                  "status": "clear",
                  "clarity": 0.45,
                  "dt": 0.008,
                  "eventId": "e6-3508",
                  "credit": 0.444
                },
                {
                  "k": 6,
                  "t": 4,
                  "chime": "p4",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e7-4008",
                  "credit": 0.9866666666666667
                },
                {
                  "k": 7,
                  "t": 4.5,
                  "chime": "p3",
                  "status": "clear",
                  "clarity": 0.45,
                  "dt": 0.008,
                  "eventId": "e8-4508",
                  "credit": 0.444
                },
                {
                  "k": 8,
                  "t": 5,
                  "chime": "p2",
                  "status": "clear",
                  "clarity": 0.98,
                  "dt": 0.008,
                  "eventId": "e9-5008",
                  "credit": 0.9669333333333333
                },
                {
                  "k": 9,
                  "t": 5.5,
                  "chime": "p1",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e10-5508",
                  "credit": 0.9866666666666667
                },
                {
                  "k": 10,
                  "t": 6,
                  "chime": "p2",
                  "status": "clear",
                  "clarity": 0.98,
                  "dt": 0.008,
                  "eventId": "e11-6008",
                  "credit": 0.9669333333333333
                },
                {
                  "k": 11,
                  "t": 6.5,
                  "chime": "p3",
                  "status": "clear",
                  "clarity": 0.45,
                  "dt": 0.008,
                  "eventId": "e12-6508",
                  "credit": 0.444
                },
                {
                  "k": 12,
                  "t": 7,
                  "chime": "p4",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e13-7008",
                  "credit": 0.9866666666666667
                },
                {
                  "k": 13,
                  "t": 7.5,
                  "chime": "p5",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e14-7508",
                  "credit": 0.9866666666666667
                },
                {
                  "k": 14,
                  "t": 8,
                  "chime": "p4",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e15-8008",
                  "credit": 0.9866666666666681
                },
                {
                  "k": 15,
                  "t": 8.5,
                  "chime": "p3",
                  "status": "clear",
                  "clarity": 0.45,
                  "dt": 0.008,
                  "eventId": "e16-8508",
                  "credit": 0.44400000000000067
                },
                {
                  "k": 16,
                  "t": 9,
                  "chime": "p2",
                  "status": "clear",
                  "clarity": 0.98,
                  "dt": 0.008,
                  "eventId": "e17-9008",
                  "credit": 0.9669333333333348
                },
                {
                  "k": 17,
                  "t": 9.5,
                  "chime": "p3",
                  "status": "clear",
                  "clarity": 0.45,
                  "dt": 0.008,
                  "eventId": "e18-9508",
                  "credit": 0.44400000000000067
                },
                {
                  "k": 18,
                  "t": 10,
                  "chime": "p4",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e19-10008",
                  "credit": 0.9866666666666681
                },
                {
                  "k": 19,
                  "t": 10.5,
                  "chime": "p5",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e20-10508",
                  "credit": 0.9866666666666681
                },
                {
                  "k": 20,
                  "t": 11,
                  "chime": "p4",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e21-11008",
                  "credit": 0.9866666666666681
                },
                {
                  "k": 21,
                  "t": 11.5,
                  "chime": "p5",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e22-11508",
                  "credit": 0.9866666666666681
                },
                {
                  "k": 22,
                  "t": 12,
                  "chime": "p4",
                  "status": "clear",
                  "clarity": 1,
                  "dt": 0.008,
                  "eventId": "e23-12008",
                  "credit": 0.9866666666666681
                },
                {
                  "k": 23,
                  "t": 12.5,
                  "chime": "p3",
                  "status": "clear",
                  "clarity": 0.45,
                  "dt": 0.008,
                  "eventId": "e24-12508",
                  "credit": 0.44400000000000067
                }
              ],
              "clearBeats": 24,
              "totalBeats": 24,
              "beatScore": 82,
              "accidental": [],
              "audibleAccidentalCount": 0,
              "muffled": [],
              "muffledCount": 0,
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "side": "left",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "expectedCrossT": 1,
                  "cue": {
                    "t": 1.008,
                    "kind": "direct",
                    "clarity": 1,
                    "eventId": "e1-1008"
                  },
                  "falseCue": null,
                  "crossT": 1.692,
                  "crossDelta": 0.692,
                  "status": "ontime",
                  "reason": "cue-ok"
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "side": "right",
                  "cueChime": "p4",
                  "cueBeat": 20,
                  "cueTime": 11,
                  "expectedCrossT": 11,
                  "cue": {
                    "t": 11.008,
                    "kind": "direct",
                    "clarity": 1,
                    "eventId": "e21-11008"
                  },
                  "falseCue": null,
                  "crossT": 11.383,
                  "crossDelta": 0.383,
                  "status": "ontime",
                  "reason": "cue-ok"
                }
              ],
              "falseCues": [],
              "echoTrails": [
                {
                  "eventId": "e19-10008",
                  "chime": "p4",
                  "t": 10.008,
                  "actor": "B",
                  "cueTime": 11,
                  "overlap": 0.49
                },
                {
                  "eventId": "e20-10508",
                  "chime": "p5",
                  "t": 10.508,
                  "actor": "B",
                  "cueTime": 11,
                  "overlap": 0.77
                }
              ],
              "echoOverlapCount": 2,
              "score": 100,
              "grade": "满堂彩",
              "headline": "节拍听清、演员准时，风铃与纸偶合成一台好戏。",
              "flags": [],
              "padAnalysis": {
                "padPoint": "p3",
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": {
                "score": 100,
                "grade": "满堂彩",
                "clearBeats": 24,
                "totalBeats": 24,
                "audibleAccidentalCount": 0,
                "entrances": [
                  {
                    "actor": "A",
                    "status": "ontime",
                    "crossT": 1.692,
                    "cue": {
                      "t": 1.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e1-1008"
                    }
                  },
                  {
                    "actor": "B",
                    "status": "ontime",
                    "crossT": 11.383,
                    "cue": {
                      "t": 11.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e21-11008"
                    }
                  }
                ],
                "falseCues": []
              },
              "eventCount": 24
            }
          }
        },
        "padExperiments": {
          "melody": [
            {
              "padPoint": null,
              "score": 100,
              "grade": "满堂彩",
              "headline": "节拍听清、演员准时，风铃与纸偶合成一台好戏。",
              "clearBeats": 16,
              "totalBeats": 16,
              "beatScore": 96,
              "eventCount": 16,
              "audibleAccidentalCount": 0,
              "muffledCount": 0,
              "echoOverlapCount": 2,
              "flags": [],
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "cueClarity": 1,
                  "cueEventId": "e1-1008",
                  "crossT": 1.258,
                  "crossDelta": 0.258,
                  "falseCue": null
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p4",
                  "cueBeat": 14,
                  "cueTime": 10.333,
                  "cueClarity": 1,
                  "cueEventId": "e15-10342",
                  "crossT": 10.717,
                  "crossDelta": 0.384,
                  "falseCue": null
                }
              ],
              "padAnalysis": {
                "padPoint": null,
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": null
            },
            {
              "padPoint": "p1",
              "score": 80,
              "grade": "登台有成",
              "headline": "主体节拍成立，个别误触或入场偏差需要再排。",
              "clearBeats": 16,
              "totalBeats": 16,
              "beatScore": 89,
              "eventCount": 16,
              "audibleAccidentalCount": 0,
              "muffledCount": 0,
              "echoOverlapCount": 2,
              "flags": [],
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "status": "cueLost",
                  "reason": "pad-muted-cue",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "cueClarity": null,
                  "cueEventId": null,
                  "crossT": 1.258,
                  "crossDelta": 0.258,
                  "falseCue": null
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p4",
                  "cueBeat": 14,
                  "cueTime": 10.333,
                  "cueClarity": 1,
                  "cueEventId": "e15-10342",
                  "crossT": 10.717,
                  "crossDelta": 0.384,
                  "falseCue": null
                }
              ],
              "padAnalysis": {
                "padPoint": "p1",
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [
                  "A"
                ],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": {
                "score": 100,
                "grade": "满堂彩",
                "clearBeats": 16,
                "totalBeats": 16,
                "audibleAccidentalCount": 0,
                "falseCues": [],
                "entrances": [
                  {
                    "actor": "A",
                    "status": "ontime",
                    "crossT": 1.258,
                    "cue": {
                      "t": 1.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e1-1008"
                    }
                  },
                  {
                    "actor": "B",
                    "status": "ontime",
                    "crossT": 10.717,
                    "cue": {
                      "t": 10.342,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e15-10342"
                    }
                  }
                ]
              }
            },
            {
              "padPoint": "p2",
              "score": 100,
              "grade": "满堂彩",
              "headline": "节拍听清、演员准时，风铃与纸偶合成一台好戏。",
              "clearBeats": 16,
              "totalBeats": 16,
              "beatScore": 81,
              "eventCount": 16,
              "audibleAccidentalCount": 0,
              "muffledCount": 0,
              "echoOverlapCount": 2,
              "flags": [],
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "cueClarity": 1,
                  "cueEventId": "e1-1008",
                  "crossT": 1.258,
                  "crossDelta": 0.258,
                  "falseCue": null
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p4",
                  "cueBeat": 14,
                  "cueTime": 10.333,
                  "cueClarity": 1,
                  "cueEventId": "e15-10342",
                  "crossT": 10.717,
                  "crossDelta": 0.384,
                  "falseCue": null
                }
              ],
              "padAnalysis": {
                "padPoint": "p2",
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": {
                "score": 100,
                "grade": "满堂彩",
                "clearBeats": 16,
                "totalBeats": 16,
                "audibleAccidentalCount": 0,
                "falseCues": [],
                "entrances": [
                  {
                    "actor": "A",
                    "status": "ontime",
                    "crossT": 1.258,
                    "cue": {
                      "t": 1.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e1-1008"
                    }
                  },
                  {
                    "actor": "B",
                    "status": "ontime",
                    "crossT": 10.717,
                    "cue": {
                      "t": 10.342,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e15-10342"
                    }
                  }
                ]
              }
            },
            {
              "padPoint": "p3",
              "score": 100,
              "grade": "满堂彩",
              "headline": "节拍听清、演员准时，风铃与纸偶合成一台好戏。",
              "clearBeats": 16,
              "totalBeats": 16,
              "beatScore": 84,
              "eventCount": 16,
              "audibleAccidentalCount": 0,
              "muffledCount": 0,
              "echoOverlapCount": 2,
              "flags": [],
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "cueClarity": 1,
                  "cueEventId": "e1-1008",
                  "crossT": 1.258,
                  "crossDelta": 0.258,
                  "falseCue": null
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p4",
                  "cueBeat": 14,
                  "cueTime": 10.333,
                  "cueClarity": 1,
                  "cueEventId": "e15-10342",
                  "crossT": 10.717,
                  "crossDelta": 0.384,
                  "falseCue": null
                }
              ],
              "padAnalysis": {
                "padPoint": "p3",
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": {
                "score": 100,
                "grade": "满堂彩",
                "clearBeats": 16,
                "totalBeats": 16,
                "audibleAccidentalCount": 0,
                "falseCues": [],
                "entrances": [
                  {
                    "actor": "A",
                    "status": "ontime",
                    "crossT": 1.258,
                    "cue": {
                      "t": 1.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e1-1008"
                    }
                  },
                  {
                    "actor": "B",
                    "status": "ontime",
                    "crossT": 10.717,
                    "cue": {
                      "t": 10.342,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e15-10342"
                    }
                  }
                ]
              }
            },
            {
              "padPoint": "p4",
              "score": 80,
              "grade": "登台有成",
              "headline": "尾声的入场信号被软垫闷掉，末位演员无法接到 cue——这正是只垫一个挂点的代价。",
              "clearBeats": 16,
              "totalBeats": 16,
              "beatScore": 86,
              "eventCount": 16,
              "audibleAccidentalCount": 0,
              "muffledCount": 0,
              "echoOverlapCount": 2,
              "flags": [
                "finale-signal-lost"
              ],
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "cueClarity": 1,
                  "cueEventId": "e1-1008",
                  "crossT": 1.258,
                  "crossDelta": 0.258,
                  "falseCue": null
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "status": "cueLost",
                  "reason": "pad-muted-cue",
                  "cueChime": "p4",
                  "cueBeat": 14,
                  "cueTime": 10.333,
                  "cueClarity": null,
                  "cueEventId": null,
                  "crossT": 10.717,
                  "crossDelta": 0.384,
                  "falseCue": null
                }
              ],
              "padAnalysis": {
                "padPoint": "p4",
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [
                  "B"
                ],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": {
                "score": 100,
                "grade": "满堂彩",
                "clearBeats": 16,
                "totalBeats": 16,
                "audibleAccidentalCount": 0,
                "falseCues": [],
                "entrances": [
                  {
                    "actor": "A",
                    "status": "ontime",
                    "crossT": 1.258,
                    "cue": {
                      "t": 1.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e1-1008"
                    }
                  },
                  {
                    "actor": "B",
                    "status": "ontime",
                    "crossT": 10.717,
                    "cue": {
                      "t": 10.342,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e15-10342"
                    }
                  }
                ]
              }
            },
            {
              "padPoint": "p5",
              "score": 100,
              "grade": "满堂彩",
              "headline": "节拍听清、演员准时，风铃与纸偶合成一台好戏。",
              "clearBeats": 16,
              "totalBeats": 16,
              "beatScore": 90,
              "eventCount": 16,
              "audibleAccidentalCount": 0,
              "muffledCount": 0,
              "echoOverlapCount": 2,
              "flags": [],
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "cueClarity": 1,
                  "cueEventId": "e1-1008",
                  "crossT": 1.258,
                  "crossDelta": 0.258,
                  "falseCue": null
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p4",
                  "cueBeat": 14,
                  "cueTime": 10.333,
                  "cueClarity": 1,
                  "cueEventId": "e15-10342",
                  "crossT": 10.717,
                  "crossDelta": 0.384,
                  "falseCue": null
                }
              ],
              "padAnalysis": {
                "padPoint": "p5",
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": {
                "score": 100,
                "grade": "满堂彩",
                "clearBeats": 16,
                "totalBeats": 16,
                "audibleAccidentalCount": 0,
                "falseCues": [],
                "entrances": [
                  {
                    "actor": "A",
                    "status": "ontime",
                    "crossT": 1.258,
                    "cue": {
                      "t": 1.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e1-1008"
                    }
                  },
                  {
                    "actor": "B",
                    "status": "ontime",
                    "crossT": 10.717,
                    "cue": {
                      "t": 10.342,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e15-10342"
                    }
                  }
                ]
              }
            }
          ],
          "action": [
            {
              "padPoint": null,
              "score": 100,
              "grade": "满堂彩",
              "headline": "节拍听清、演员准时，风铃与纸偶合成一台好戏。",
              "clearBeats": 24,
              "totalBeats": 24,
              "beatScore": 95,
              "eventCount": 24,
              "audibleAccidentalCount": 0,
              "muffledCount": 0,
              "echoOverlapCount": 2,
              "flags": [],
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "cueClarity": 1,
                  "cueEventId": "e1-1008",
                  "crossT": 1.692,
                  "crossDelta": 0.692,
                  "falseCue": null
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p4",
                  "cueBeat": 20,
                  "cueTime": 11,
                  "cueClarity": 1,
                  "cueEventId": "e21-11008",
                  "crossT": 11.383,
                  "crossDelta": 0.383,
                  "falseCue": null
                }
              ],
              "padAnalysis": {
                "padPoint": null,
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": null
            },
            {
              "padPoint": "p1",
              "score": 80,
              "grade": "登台有成",
              "headline": "主体节拍成立，个别误触或入场偏差需要再排。",
              "clearBeats": 24,
              "totalBeats": 24,
              "beatScore": 89,
              "eventCount": 24,
              "audibleAccidentalCount": 0,
              "muffledCount": 0,
              "echoOverlapCount": 2,
              "flags": [],
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "status": "cueLost",
                  "reason": "pad-muted-cue",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "cueClarity": null,
                  "cueEventId": null,
                  "crossT": 1.692,
                  "crossDelta": 0.692,
                  "falseCue": null
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p4",
                  "cueBeat": 20,
                  "cueTime": 11,
                  "cueClarity": 1,
                  "cueEventId": "e21-11008",
                  "crossT": 11.383,
                  "crossDelta": 0.383,
                  "falseCue": null
                }
              ],
              "padAnalysis": {
                "padPoint": "p1",
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [
                  "A"
                ],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": {
                "score": 100,
                "grade": "满堂彩",
                "clearBeats": 24,
                "totalBeats": 24,
                "audibleAccidentalCount": 0,
                "falseCues": [],
                "entrances": [
                  {
                    "actor": "A",
                    "status": "ontime",
                    "crossT": 1.692,
                    "cue": {
                      "t": 1.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e1-1008"
                    }
                  },
                  {
                    "actor": "B",
                    "status": "ontime",
                    "crossT": 11.383,
                    "cue": {
                      "t": 11.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e21-11008"
                    }
                  }
                ]
              }
            },
            {
              "padPoint": "p2",
              "score": 100,
              "grade": "满堂彩",
              "headline": "节拍听清、演员准时，风铃与纸偶合成一台好戏。",
              "clearBeats": 24,
              "totalBeats": 24,
              "beatScore": 85,
              "eventCount": 24,
              "audibleAccidentalCount": 0,
              "muffledCount": 0,
              "echoOverlapCount": 2,
              "flags": [],
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "cueClarity": 1,
                  "cueEventId": "e1-1008",
                  "crossT": 1.692,
                  "crossDelta": 0.692,
                  "falseCue": null
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p4",
                  "cueBeat": 20,
                  "cueTime": 11,
                  "cueClarity": 1,
                  "cueEventId": "e21-11008",
                  "crossT": 11.383,
                  "crossDelta": 0.383,
                  "falseCue": null
                }
              ],
              "padAnalysis": {
                "padPoint": "p2",
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": {
                "score": 100,
                "grade": "满堂彩",
                "clearBeats": 24,
                "totalBeats": 24,
                "audibleAccidentalCount": 0,
                "falseCues": [],
                "entrances": [
                  {
                    "actor": "A",
                    "status": "ontime",
                    "crossT": 1.692,
                    "cue": {
                      "t": 1.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e1-1008"
                    }
                  },
                  {
                    "actor": "B",
                    "status": "ontime",
                    "crossT": 11.383,
                    "cue": {
                      "t": 11.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e21-11008"
                    }
                  }
                ]
              }
            },
            {
              "padPoint": "p3",
              "score": 100,
              "grade": "满堂彩",
              "headline": "节拍听清、演员准时，风铃与纸偶合成一台好戏。",
              "clearBeats": 24,
              "totalBeats": 24,
              "beatScore": 82,
              "eventCount": 24,
              "audibleAccidentalCount": 0,
              "muffledCount": 0,
              "echoOverlapCount": 2,
              "flags": [],
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "cueClarity": 1,
                  "cueEventId": "e1-1008",
                  "crossT": 1.692,
                  "crossDelta": 0.692,
                  "falseCue": null
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p4",
                  "cueBeat": 20,
                  "cueTime": 11,
                  "cueClarity": 1,
                  "cueEventId": "e21-11008",
                  "crossT": 11.383,
                  "crossDelta": 0.383,
                  "falseCue": null
                }
              ],
              "padAnalysis": {
                "padPoint": "p3",
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": {
                "score": 100,
                "grade": "满堂彩",
                "clearBeats": 24,
                "totalBeats": 24,
                "audibleAccidentalCount": 0,
                "falseCues": [],
                "entrances": [
                  {
                    "actor": "A",
                    "status": "ontime",
                    "crossT": 1.692,
                    "cue": {
                      "t": 1.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e1-1008"
                    }
                  },
                  {
                    "actor": "B",
                    "status": "ontime",
                    "crossT": 11.383,
                    "cue": {
                      "t": 11.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e21-11008"
                    }
                  }
                ]
              }
            },
            {
              "padPoint": "p4",
              "score": 80,
              "grade": "登台有成",
              "headline": "尾声的入场信号被软垫闷掉，末位演员无法接到 cue——这正是只垫一个挂点的代价。",
              "clearBeats": 24,
              "totalBeats": 24,
              "beatScore": 83,
              "eventCount": 24,
              "audibleAccidentalCount": 0,
              "muffledCount": 0,
              "echoOverlapCount": 2,
              "flags": [
                "finale-signal-lost"
              ],
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "cueClarity": 1,
                  "cueEventId": "e1-1008",
                  "crossT": 1.692,
                  "crossDelta": 0.692,
                  "falseCue": null
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "status": "cueLost",
                  "reason": "pad-muted-cue",
                  "cueChime": "p4",
                  "cueBeat": 20,
                  "cueTime": 11,
                  "cueClarity": null,
                  "cueEventId": null,
                  "crossT": 11.383,
                  "crossDelta": 0.383,
                  "falseCue": null
                }
              ],
              "padAnalysis": {
                "padPoint": "p4",
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [
                  "B"
                ],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": {
                "score": 100,
                "grade": "满堂彩",
                "clearBeats": 24,
                "totalBeats": 24,
                "audibleAccidentalCount": 0,
                "falseCues": [],
                "entrances": [
                  {
                    "actor": "A",
                    "status": "ontime",
                    "crossT": 1.692,
                    "cue": {
                      "t": 1.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e1-1008"
                    }
                  },
                  {
                    "actor": "B",
                    "status": "ontime",
                    "crossT": 11.383,
                    "cue": {
                      "t": 11.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e21-11008"
                    }
                  }
                ]
              }
            },
            {
              "padPoint": "p5",
              "score": 100,
              "grade": "满堂彩",
              "headline": "节拍听清、演员准时，风铃与纸偶合成一台好戏。",
              "clearBeats": 24,
              "totalBeats": 24,
              "beatScore": 90,
              "eventCount": 24,
              "audibleAccidentalCount": 0,
              "muffledCount": 0,
              "echoOverlapCount": 2,
              "flags": [],
              "entrances": [
                {
                  "actor": "A",
                  "name": "阿绫",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p1",
                  "cueBeat": 0,
                  "cueTime": 1,
                  "cueClarity": 1,
                  "cueEventId": "e1-1008",
                  "crossT": 1.692,
                  "crossDelta": 0.692,
                  "falseCue": null
                },
                {
                  "actor": "B",
                  "name": "小钟",
                  "status": "ontime",
                  "reason": "cue-ok",
                  "cueChime": "p4",
                  "cueBeat": 20,
                  "cueTime": 11,
                  "cueClarity": 1,
                  "cueEventId": "e21-11008",
                  "crossT": 11.383,
                  "crossDelta": 0.383,
                  "falseCue": null
                }
              ],
              "padAnalysis": {
                "padPoint": "p5",
                "mutedBeatCount": 0,
                "affectedBeatKs": [],
                "cueLostActors": [],
                "audibleAccidentalAfterPad": 0
              },
              "counterfactual": {
                "score": 100,
                "grade": "满堂彩",
                "clearBeats": 24,
                "totalBeats": 24,
                "audibleAccidentalCount": 0,
                "falseCues": [],
                "entrances": [
                  {
                    "actor": "A",
                    "status": "ontime",
                    "crossT": 1.692,
                    "cue": {
                      "t": 1.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e1-1008"
                    }
                  },
                  {
                    "actor": "B",
                    "status": "ontime",
                    "crossT": 11.383,
                    "cue": {
                      "t": 11.008,
                      "kind": "direct",
                      "clarity": 1,
                      "eventId": "e21-11008"
                    }
                  }
                ]
              }
            }
          ]
        },
        "checksum": {
          "algorithm": "sha256",
          "canonicalization": "wcp-canonical-v1",
          "value": "25db1dcb84a1bf58d9dbfbce52fa1942885ef13e4fe567051bc9b65d9b03c322"
        }
      }
    }
  }
};
});
