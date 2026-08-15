export const generalWarmupProtocol = [
  {
    name: "Pallof Press",
    reps: "10 reps / side",
    videoUrl: "https://youtube.com/shorts/ABKRrQajZIE"
  },
  {
    name: "Pallof Rotation",
    reps: "10 reps / side",
    videoUrl: "https://youtube.com/shorts/nbbkibIUTSc"
  },
  {
    name: "External Rotation",
    reps: "10 reps",
    videoUrl: "https://youtube.com/shorts/y0zmesZewlA"
  }
];

export const defaultProgram = {
  programName: "Belghamdi 3-Day Split",
  days: [
    {
      id: "upper",
      name: "Upper 💪",
      exercises: [
        {
          name: "Incline Chest Press Machine",
          videoUrl: "https://youtube.com/shorts/Z5SvP3R_Szg",
          warmupSets: "1~2",
          workingSets: 2,
          reps: "6~8",
          restSeconds: 240,
          alternatives: [
            { name: "DB Incline Press", videoUrl: "https://www.youtube.com/shorts/YaDodATLCDY" },
            { name: "Smith Incline Press", videoUrl: "https://www.youtube.com/shorts/pXnB5KhUxsQ" }
          ],
          notes: ""
        },
        {
          name: "T Bar Row",
          videoUrl: "https://youtube.com/shorts/d0n2wyqP_0U",
          warmupSets: "1~2",
          workingSets: 2,
          reps: "5~7",
          restSeconds: 240,
          alternatives: [
            { name: "Incline DB Row", videoUrl: "https://youtube.com/shorts/tDJ1930wyyA" },
            { name: "Cable Row", videoUrl: "https://youtube.com/shorts/cYITDnHHoUs" }
          ],
          notes: "Open your elbows outward, aim for ~90° angle based on shoulder comfort"
        },
        {
          name: "Machine Shoulder Press",
          videoUrl: "https://youtube.com/shorts/DtJY_WLvH7Q",
          warmupSets: "1",
          workingSets: 2,
          reps: "6~10",
          restSeconds: 240,
          alternatives: [
            { name: "DB Shoulder Press", videoUrl: "https://www.youtube.com/shorts/iXgTZx1RKrY" }
          ],
          notes: "Hips forward, back straight — do not arch"
        },
        {
          name: "Machine Wide Grip Lat Pulldown",
          videoUrl: "https://youtube.com/shorts/z9qcfPgQ4x0",
          warmupSets: "1",
          workingSets: 2,
          reps: "6~8",
          restSeconds: 240,
          alternatives: [
            { name: "Cable Wide Grip Lat Pulldown", videoUrl: "https://youtube.com/shorts/EZyiohrj6AQ" }
          ],
          notes: "Focus on elbow path and scapular retraction, not just pulling"
        },
        {
          name: "Machine Lateral Raises",
          videoUrl: "https://youtube.com/shorts/ay-KscqBbd8",
          warmupSets: "1",
          workingSets: 3,
          reps: "6~8",
          restSeconds: 240,
          alternatives: [
            { name: "Cable Lateral Raises", videoUrl: "https://youtube.com/shorts/WF9oZyEHnU4" },
            { name: "DB Lateral Raises", videoUrl: "https://youtube.com/shorts/AMK2ju7Q68c" }
          ],
          notes: "Movement comes from the shoulder only, not the whole body"
        },
        {
          name: "SA Tricep Pushdown",
          videoUrl: "https://www.youtube.com/shorts/Uliit9B7Xpg",
          warmupSets: "0",
          workingSets: 2,
          reps: "6~10",
          restSeconds: 240,
          alternatives: [
            { name: "Double Rope Pushdown", videoUrl: "https://youtube.com/shorts/qMen5GVP5fo" }
          ],
          notes: "Extend at the elbow only — no body sway, no shoulder movement"
        },
        {
          name: "DB Curls",
          videoUrl: "https://youtube.com/shorts/x1SHMISDxxU",
          warmupSets: "1",
          workingSets: 2,
          reps: "6~10",
          restSeconds: 240,
          alternatives: [],
          notes: "Full range from elbow only — no swinging, no shoulder involvement"
        }
      ]
    },
    {
      id: "lower",
      name: "Lower 🦵",
      exercises: [
        {
          name: "Hack Squat",
          videoUrl: "https://youtube.com/shorts/UzXKN92fujQ",
          warmupSets: "1~3",
          workingSets: 2,
          reps: "5~8",
          restSeconds: 300,
          alternatives: [
            { name: "Smith Squat", videoUrl: "https://www.youtube.com/shorts/auTv65tBsu8" },
            { name: "Leg Press", videoUrl: "https://youtube.com/shorts/G5SNv5uM84Q" }
          ],
          notes: "120° knee flexion is enough for quad targeting, but aim for full depth"
        },
        {
          name: "SLDL",
          videoUrl: "https://youtube.com/shorts/6RM-fjPM7sg",
          warmupSets: "1~3",
          workingSets: 2,
          reps: "5~7",
          restSeconds: 300,
          alternatives: [
            { name: "RDL", videoUrl: "https://youtube.com/shorts/Nc14nw0tRGw" },
            { name: "Hip Extension", videoUrl: "https://youtube.com/shorts/hnLjsUQsNQA" }
          ],
          notes: "If flexibility does not allow SLDL, use RDL instead"
        },
        {
          name: "Leg Extension",
          videoUrl: "https://youtube.com/shorts/feQt2tJe_ks",
          warmupSets: "1~2",
          workingSets: 2,
          reps: "6~10",
          restSeconds: 240,
          alternatives: [],
          notes: "If machine is unavailable, perform Banded Leg Extension"
        },
        {
          name: "Seated Leg Curl",
          videoUrl: "https://youtube.com/shorts/j1nMlG_e79c",
          warmupSets: "1~2",
          workingSets: 2,
          reps: "6~10",
          restSeconds: 240,
          alternatives: [
            { name: "Lying Leg Curl", videoUrl: "https://youtube.com/shorts/fsjmpp8SZIQ" }
          ],
          notes: "Stay anchored to the seat — no lower back movement"
        },
        {
          name: "Hip Adduction",
          videoUrl: "https://youtube.com/shorts/qfiyJLkQC3s",
          warmupSets: "1~2",
          workingSets: 1,
          reps: "6~8",
          restSeconds: 240,
          alternatives: [
            { name: "Cable Hip Adduction", videoUrl: "https://youtube.com/shorts/jsNc9yG2x_Q" }
          ],
          notes: "Select appropriate weight and aim to improve muscle flexibility"
        },
        {
          name: "Leg Press Calf Raises",
          videoUrl: "https://youtube.com/shorts/wfFMMCjSDDg",
          warmupSets: "1~2",
          workingSets: 2,
          reps: "6~8",
          restSeconds: 180,
          alternatives: [
            { name: "Smith Calf Raises", videoUrl: "https://www.youtube.com/shorts/8YuFuc9gqYg" }
          ],
          notes: "Keep knees locked throughout"
        },
        {
          name: "Lat Pulldown Crunches",
          videoUrl: "https://youtube.com/shorts/PoJb1yOd6Y4",
          warmupSets: "1",
          workingSets: 2,
          reps: "6~10",
          restSeconds: 180,
          alternatives: [
            { name: "Cable Crunch", videoUrl: "https://www.youtube.com/shorts/hC35L2es1bs" }
          ],
          notes: "Movement comes from spinal flexion, not the whole back"
        }
      ]
    },
    {
      id: "full",
      name: "Full Body 🔥",
      exercises: [
        {
          name: "Chest Press Machine",
          videoUrl: "https://youtube.com/shorts/dnp30xZH2UI",
          warmupSets: "1~2",
          workingSets: 2,
          reps: "8~10",
          restSeconds: 240,
          alternatives: [
            { name: "DB Flat Press", videoUrl: "https://youtube.com/shorts/jmlQ7szxTqg" },
            { name: "Smith Flat Press", videoUrl: "https://www.youtube.com/shorts/pbOihKgGiwQ" }
          ],
          notes: "If gym permits and machine is uncomfortable, perform on cables"
        },
        {
          name: "SA Lat Row",
          videoUrl: "https://youtube.com/shorts/nXwinX8Mf0Y",
          warmupSets: "1",
          workingSets: 2,
          reps: "6~10",
          restSeconds: 240,
          alternatives: [
            { name: "Cable SA Lat Row", videoUrl: "https://youtube.com/shorts/o5Np1jY_mPU" },
            { name: "DB SA Lat Row", videoUrl: "https://youtube.com/shorts/ibFuncziJLE" }
          ],
          notes: "Keep body stable throughout the full movement"
        },
        {
          name: "Upperback Pulldown",
          videoUrl: "https://youtube.com/shorts/LIQOa4Hwvr8",
          warmupSets: "1~2",
          workingSets: 1,
          reps: "6~8",
          restSeconds: 240,
          alternatives: [],
          notes: "Lock your lean angle — do not rock back and forth with the bar"
        },
        {
          name: "SA Rear Delt Flies",
          videoUrl: "https://youtube.com/shorts/-FNusuPYDkM",
          warmupSets: "1",
          workingSets: 2,
          reps: "6~10",
          restSeconds: 240,
          alternatives: [
            { name: "Reverse Pec Dec", videoUrl: "https://www.youtube.com/shorts/p7PBTzvja4w" }
          ],
          notes: "Retract scapula first, then initiate the movement from the rear delt"
        },
        {
          name: "DB Preacher Curl",
          videoUrl: "https://youtube.com/shorts/QSlGOTEGY6U",
          warmupSets: "1",
          workingSets: 2,
          reps: "6~10",
          restSeconds: 240,
          alternatives: [
            { name: "Face Away Curl", videoUrl: "https://youtube.com/shorts/ydM2_VRtEes" },
            { name: "DB Curls", videoUrl: "https://youtube.com/shorts/x1SHMISDxxU" }
          ],
          notes: "Elbow only — no swinging"
        },
        {
          name: "SA Tricep Pushdown",
          videoUrl: "https://www.youtube.com/shorts/Uliit9B7Xpg",
          warmupSets: "0",
          workingSets: 2,
          reps: "6~10",
          restSeconds: 240,
          alternatives: [
            { name: "Double Rope Pushdown", videoUrl: "https://youtube.com/shorts/qMen5GVP5fo" }
          ],
          notes: "Extend at the elbow only — no body sway"
        },
        {
          name: "Wrist Curls",
          videoUrl: "https://youtube.com/shorts/2jGS_GuSA90",
          warmupSets: "1",
          workingSets: 2,
          reps: "6~10",
          restSeconds: 180,
          alternatives: [],
          notes: "Let fingers open fully on the way down, full contraction on the way up"
        }
      ]
    }
  ]
};
