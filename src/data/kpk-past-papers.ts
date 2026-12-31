import { buildSnapshotDataset } from "@/data/kpk-dataset";

export type PastPaperBlueprintKind = "CENTRAL_TEST" | "UNIVERSITY_TEST" | "BISE_BOARD" | "SCHOLARSHIP_TEST";

export interface PastPaperSection {
  subject: string;
  mcqs: number;
  marks: number;
}

export interface PastPaperSampleMcq {
  subject: string;
  question: string;
  options: [string, string, string, string];
  answerIndex: number;
  explanation: string;
}

export interface PastPaperBlueprint {
  slug: string;
  kind: PastPaperBlueprintKind;
  testCode: "ETEA" | "KMU-CAT" | "MDCAT" | "NTS-NAT" | null;
  title: string;
  year: number;
  session: string;
  track: string;
  conductingBody: string;
  applicableInstitutes: readonly string[]; // institute slugs
  totalMcqs: number;
  totalMarks: number;
  durationMinutes: number;
  negativeMarking: string;
  sections: readonly PastPaperSection[];
  sampleMcqs: readonly PastPaperSampleMcq[];
  pdfUrl: string | null;
  statusNote: string;
}

const BASE_PAST_PAPER_BLUEPRINTS: PastPaperBlueprint[] = [
  {
    "slug": "etea-engineering-pre-engineering-2023",
    "kind": "CENTRAL_TEST",
    "testCode": "ETEA",
    "title": "ETEA Engineering Entrance Test (Pre-Engineering) 2023",
    "year": 2023,
    "session": "Annual",
    "track": "Engineering",
    "conductingBody": "Educational Testing & Evaluation Agency (ETEA), Khyber Pakhtunkhwa",
    "applicableInstitutes": [
      "uet-peshawar",
      "uet-mardan",
      "university-of-engineering-and-applied-sciences-swat",
      "cecos-university-peshawar",
      "sarhad-university-peshawar",
      "city-university-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking)",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Physics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Chemistry",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "If f(x)=x^2-5x+6, then f(2) equals:?",
        "options": [
          "0",
          "1",
          "2",
          "-2"
        ],
        "answerIndex": 0,
        "explanation": "Substitute x=2: 4-10+6=0."
      },
      {
        "subject": "Physics",
        "question": "The SI unit of electric potential is:",
        "options": [
          "Ampere",
          "Volt",
          "Ohm",
          "Watt"
        ],
        "answerIndex": 1,
        "explanation": "Electric potential is measured in volts (Joule per Coulomb)."
      },
      {
        "subject": "English",
        "question": "Choose the correct synonym of 'abundant':",
        "options": [
          "Scarce",
          "Plentiful",
          "Tiny",
          "Hidden"
        ],
        "answerIndex": 1,
        "explanation": "Abundant means plentiful or more than enough."
      },
      {
        "subject": "Mathematics",
        "question": "Derivative of sin(x) with respect to x is:",
        "options": [
          "cos(x)",
          "-cos(x)",
          "sin(x)",
          "-sin(x)"
        ],
        "answerIndex": 0,
        "explanation": "d/dx sin(x)=cos(x)."
      },
      {
        "subject": "Physics",
        "question": "Newton's second law gives F =",
        "options": [
          "mv",
          "ma",
          "m/a",
          "a/m"
        ],
        "answerIndex": 1,
        "explanation": "Force equals mass times acceleration (F=ma)."
      },
      {
        "subject": "Chemistry",
        "question": "Atomic number of oxygen is:",
        "options": [
          "6",
          "7",
          "8",
          "16"
        ],
        "answerIndex": 2,
        "explanation": "Oxygen has 8 protons, so atomic number is 8."
      },
      {
        "subject": "Chemistry",
        "question": "pH of a neutral solution at 25°C is:",
        "options": [
          "0",
          "7",
          "14",
          "1"
        ],
        "answerIndex": 1,
        "explanation": "Neutral water has pH 7 at 25°C."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "etea-engineering-computer-science-2023",
    "kind": "CENTRAL_TEST",
    "testCode": "ETEA",
    "title": "ETEA Engineering Entrance Test (Computer Science) 2023",
    "year": 2023,
    "session": "Annual",
    "track": "Computer Science",
    "conductingBody": "Educational Testing & Evaluation Agency (ETEA), Khyber Pakhtunkhwa",
    "applicableInstitutes": [
      "uet-peshawar",
      "uet-mardan",
      "university-of-engineering-and-applied-sciences-swat",
      "cecos-university-peshawar",
      "sarhad-university-peshawar",
      "city-university-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking)",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Physics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Computer Science",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "If f(x)=x^2-5x+6, then f(2) equals:?",
        "options": [
          "0",
          "1",
          "2",
          "-2"
        ],
        "answerIndex": 0,
        "explanation": "Substitute x=2: 4-10+6=0."
      },
      {
        "subject": "Physics",
        "question": "The SI unit of electric potential is:",
        "options": [
          "Ampere",
          "Volt",
          "Ohm",
          "Watt"
        ],
        "answerIndex": 1,
        "explanation": "Electric potential is measured in volts (Joule per Coulomb)."
      },
      {
        "subject": "English",
        "question": "Choose the correct synonym of 'abundant':",
        "options": [
          "Scarce",
          "Plentiful",
          "Tiny",
          "Hidden"
        ],
        "answerIndex": 1,
        "explanation": "Abundant means plentiful or more than enough."
      },
      {
        "subject": "Mathematics",
        "question": "Derivative of sin(x) with respect to x is:",
        "options": [
          "cos(x)",
          "-cos(x)",
          "sin(x)",
          "-sin(x)"
        ],
        "answerIndex": 0,
        "explanation": "d/dx sin(x)=cos(x)."
      },
      {
        "subject": "Physics",
        "question": "Newton's second law gives F =",
        "options": [
          "mv",
          "ma",
          "m/a",
          "a/m"
        ],
        "answerIndex": 1,
        "explanation": "Force equals mass times acceleration (F=ma)."
      },
      {
        "subject": "Computer Science",
        "question": "Binary of decimal 5 is:",
        "options": [
          "101",
          "110",
          "111",
          "100"
        ],
        "answerIndex": 0,
        "explanation": "5 = 4+1 = 101 in binary."
      },
      {
        "subject": "Computer Science",
        "question": "Which one is an input device?",
        "options": [
          "Monitor",
          "Printer",
          "Keyboard",
          "Speaker"
        ],
        "answerIndex": 2,
        "explanation": "Keyboard is used to input data into a computer."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "etea-engineering-pre-engineering-2024",
    "kind": "CENTRAL_TEST",
    "testCode": "ETEA",
    "title": "ETEA Engineering Entrance Test (Pre-Engineering) 2024",
    "year": 2024,
    "session": "Annual",
    "track": "Engineering",
    "conductingBody": "Educational Testing & Evaluation Agency (ETEA), Khyber Pakhtunkhwa",
    "applicableInstitutes": [
      "uet-peshawar",
      "uet-mardan",
      "university-of-engineering-and-applied-sciences-swat",
      "cecos-university-peshawar",
      "sarhad-university-peshawar",
      "city-university-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking)",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Physics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Chemistry",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "If f(x)=x^2-5x+6, then f(2) equals:?",
        "options": [
          "0",
          "1",
          "2",
          "-2"
        ],
        "answerIndex": 0,
        "explanation": "Substitute x=2: 4-10+6=0."
      },
      {
        "subject": "Physics",
        "question": "The SI unit of electric potential is:",
        "options": [
          "Ampere",
          "Volt",
          "Ohm",
          "Watt"
        ],
        "answerIndex": 1,
        "explanation": "Electric potential is measured in volts (Joule per Coulomb)."
      },
      {
        "subject": "English",
        "question": "Choose the correct synonym of 'abundant':",
        "options": [
          "Scarce",
          "Plentiful",
          "Tiny",
          "Hidden"
        ],
        "answerIndex": 1,
        "explanation": "Abundant means plentiful or more than enough."
      },
      {
        "subject": "Mathematics",
        "question": "Derivative of sin(x) with respect to x is:",
        "options": [
          "cos(x)",
          "-cos(x)",
          "sin(x)",
          "-sin(x)"
        ],
        "answerIndex": 0,
        "explanation": "d/dx sin(x)=cos(x)."
      },
      {
        "subject": "Physics",
        "question": "Newton's second law gives F =",
        "options": [
          "mv",
          "ma",
          "m/a",
          "a/m"
        ],
        "answerIndex": 1,
        "explanation": "Force equals mass times acceleration (F=ma)."
      },
      {
        "subject": "Chemistry",
        "question": "Atomic number of oxygen is:",
        "options": [
          "6",
          "7",
          "8",
          "16"
        ],
        "answerIndex": 2,
        "explanation": "Oxygen has 8 protons, so atomic number is 8."
      },
      {
        "subject": "Chemistry",
        "question": "pH of a neutral solution at 25°C is:",
        "options": [
          "0",
          "7",
          "14",
          "1"
        ],
        "answerIndex": 1,
        "explanation": "Neutral water has pH 7 at 25°C."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "etea-engineering-computer-science-2024",
    "kind": "CENTRAL_TEST",
    "testCode": "ETEA",
    "title": "ETEA Engineering Entrance Test (Computer Science) 2024",
    "year": 2024,
    "session": "Annual",
    "track": "Computer Science",
    "conductingBody": "Educational Testing & Evaluation Agency (ETEA), Khyber Pakhtunkhwa",
    "applicableInstitutes": [
      "uet-peshawar",
      "uet-mardan",
      "university-of-engineering-and-applied-sciences-swat",
      "cecos-university-peshawar",
      "sarhad-university-peshawar",
      "city-university-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking)",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Physics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Computer Science",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "If f(x)=x^2-5x+6, then f(2) equals:?",
        "options": [
          "0",
          "1",
          "2",
          "-2"
        ],
        "answerIndex": 0,
        "explanation": "Substitute x=2: 4-10+6=0."
      },
      {
        "subject": "Physics",
        "question": "The SI unit of electric potential is:",
        "options": [
          "Ampere",
          "Volt",
          "Ohm",
          "Watt"
        ],
        "answerIndex": 1,
        "explanation": "Electric potential is measured in volts (Joule per Coulomb)."
      },
      {
        "subject": "English",
        "question": "Choose the correct synonym of 'abundant':",
        "options": [
          "Scarce",
          "Plentiful",
          "Tiny",
          "Hidden"
        ],
        "answerIndex": 1,
        "explanation": "Abundant means plentiful or more than enough."
      },
      {
        "subject": "Mathematics",
        "question": "Derivative of sin(x) with respect to x is:",
        "options": [
          "cos(x)",
          "-cos(x)",
          "sin(x)",
          "-sin(x)"
        ],
        "answerIndex": 0,
        "explanation": "d/dx sin(x)=cos(x)."
      },
      {
        "subject": "Physics",
        "question": "Newton's second law gives F =",
        "options": [
          "mv",
          "ma",
          "m/a",
          "a/m"
        ],
        "answerIndex": 1,
        "explanation": "Force equals mass times acceleration (F=ma)."
      },
      {
        "subject": "Computer Science",
        "question": "Binary of decimal 5 is:",
        "options": [
          "101",
          "110",
          "111",
          "100"
        ],
        "answerIndex": 0,
        "explanation": "5 = 4+1 = 101 in binary."
      },
      {
        "subject": "Computer Science",
        "question": "Which one is an input device?",
        "options": [
          "Monitor",
          "Printer",
          "Keyboard",
          "Speaker"
        ],
        "answerIndex": 2,
        "explanation": "Keyboard is used to input data into a computer."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "etea-engineering-pre-engineering-2025",
    "kind": "CENTRAL_TEST",
    "testCode": "ETEA",
    "title": "ETEA Engineering Entrance Test (Pre-Engineering) 2025",
    "year": 2025,
    "session": "Annual",
    "track": "Engineering",
    "conductingBody": "Educational Testing & Evaluation Agency (ETEA), Khyber Pakhtunkhwa",
    "applicableInstitutes": [
      "uet-peshawar",
      "uet-mardan",
      "university-of-engineering-and-applied-sciences-swat",
      "cecos-university-peshawar",
      "sarhad-university-peshawar",
      "city-university-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking)",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Physics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Chemistry",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "If f(x)=x^2-5x+6, then f(2) equals:?",
        "options": [
          "0",
          "1",
          "2",
          "-2"
        ],
        "answerIndex": 0,
        "explanation": "Substitute x=2: 4-10+6=0."
      },
      {
        "subject": "Physics",
        "question": "The SI unit of electric potential is:",
        "options": [
          "Ampere",
          "Volt",
          "Ohm",
          "Watt"
        ],
        "answerIndex": 1,
        "explanation": "Electric potential is measured in volts (Joule per Coulomb)."
      },
      {
        "subject": "English",
        "question": "Choose the correct synonym of 'abundant':",
        "options": [
          "Scarce",
          "Plentiful",
          "Tiny",
          "Hidden"
        ],
        "answerIndex": 1,
        "explanation": "Abundant means plentiful or more than enough."
      },
      {
        "subject": "Mathematics",
        "question": "Derivative of sin(x) with respect to x is:",
        "options": [
          "cos(x)",
          "-cos(x)",
          "sin(x)",
          "-sin(x)"
        ],
        "answerIndex": 0,
        "explanation": "d/dx sin(x)=cos(x)."
      },
      {
        "subject": "Physics",
        "question": "Newton's second law gives F =",
        "options": [
          "mv",
          "ma",
          "m/a",
          "a/m"
        ],
        "answerIndex": 1,
        "explanation": "Force equals mass times acceleration (F=ma)."
      },
      {
        "subject": "Chemistry",
        "question": "Atomic number of oxygen is:",
        "options": [
          "6",
          "7",
          "8",
          "16"
        ],
        "answerIndex": 2,
        "explanation": "Oxygen has 8 protons, so atomic number is 8."
      },
      {
        "subject": "Chemistry",
        "question": "pH of a neutral solution at 25°C is:",
        "options": [
          "0",
          "7",
          "14",
          "1"
        ],
        "answerIndex": 1,
        "explanation": "Neutral water has pH 7 at 25°C."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "etea-engineering-computer-science-2025",
    "kind": "CENTRAL_TEST",
    "testCode": "ETEA",
    "title": "ETEA Engineering Entrance Test (Computer Science) 2025",
    "year": 2025,
    "session": "Annual",
    "track": "Computer Science",
    "conductingBody": "Educational Testing & Evaluation Agency (ETEA), Khyber Pakhtunkhwa",
    "applicableInstitutes": [
      "uet-peshawar",
      "uet-mardan",
      "university-of-engineering-and-applied-sciences-swat",
      "cecos-university-peshawar",
      "sarhad-university-peshawar",
      "city-university-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking)",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Physics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Computer Science",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "If f(x)=x^2-5x+6, then f(2) equals:?",
        "options": [
          "0",
          "1",
          "2",
          "-2"
        ],
        "answerIndex": 0,
        "explanation": "Substitute x=2: 4-10+6=0."
      },
      {
        "subject": "Physics",
        "question": "The SI unit of electric potential is:",
        "options": [
          "Ampere",
          "Volt",
          "Ohm",
          "Watt"
        ],
        "answerIndex": 1,
        "explanation": "Electric potential is measured in volts (Joule per Coulomb)."
      },
      {
        "subject": "English",
        "question": "Choose the correct synonym of 'abundant':",
        "options": [
          "Scarce",
          "Plentiful",
          "Tiny",
          "Hidden"
        ],
        "answerIndex": 1,
        "explanation": "Abundant means plentiful or more than enough."
      },
      {
        "subject": "Mathematics",
        "question": "Derivative of sin(x) with respect to x is:",
        "options": [
          "cos(x)",
          "-cos(x)",
          "sin(x)",
          "-sin(x)"
        ],
        "answerIndex": 0,
        "explanation": "d/dx sin(x)=cos(x)."
      },
      {
        "subject": "Physics",
        "question": "Newton's second law gives F =",
        "options": [
          "mv",
          "ma",
          "m/a",
          "a/m"
        ],
        "answerIndex": 1,
        "explanation": "Force equals mass times acceleration (F=ma)."
      },
      {
        "subject": "Computer Science",
        "question": "Binary of decimal 5 is:",
        "options": [
          "101",
          "110",
          "111",
          "100"
        ],
        "answerIndex": 0,
        "explanation": "5 = 4+1 = 101 in binary."
      },
      {
        "subject": "Computer Science",
        "question": "Which one is an input device?",
        "options": [
          "Monitor",
          "Printer",
          "Keyboard",
          "Speaker"
        ],
        "answerIndex": 2,
        "explanation": "Keyboard is used to input data into a computer."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "etea-engineering-pre-engineering-2026",
    "kind": "CENTRAL_TEST",
    "testCode": "ETEA",
    "title": "ETEA Engineering Entrance Test (Pre-Engineering) 2026",
    "year": 2026,
    "session": "Annual",
    "track": "Engineering",
    "conductingBody": "Educational Testing & Evaluation Agency (ETEA), Khyber Pakhtunkhwa",
    "applicableInstitutes": [
      "uet-peshawar",
      "uet-mardan",
      "university-of-engineering-and-applied-sciences-swat",
      "cecos-university-peshawar",
      "sarhad-university-peshawar",
      "city-university-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking)",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Physics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Chemistry",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "If f(x)=x^2-5x+6, then f(2) equals:?",
        "options": [
          "0",
          "1",
          "2",
          "-2"
        ],
        "answerIndex": 0,
        "explanation": "Substitute x=2: 4-10+6=0."
      },
      {
        "subject": "Physics",
        "question": "The SI unit of electric potential is:",
        "options": [
          "Ampere",
          "Volt",
          "Ohm",
          "Watt"
        ],
        "answerIndex": 1,
        "explanation": "Electric potential is measured in volts (Joule per Coulomb)."
      },
      {
        "subject": "English",
        "question": "Choose the correct synonym of 'abundant':",
        "options": [
          "Scarce",
          "Plentiful",
          "Tiny",
          "Hidden"
        ],
        "answerIndex": 1,
        "explanation": "Abundant means plentiful or more than enough."
      },
      {
        "subject": "Mathematics",
        "question": "Derivative of sin(x) with respect to x is:",
        "options": [
          "cos(x)",
          "-cos(x)",
          "sin(x)",
          "-sin(x)"
        ],
        "answerIndex": 0,
        "explanation": "d/dx sin(x)=cos(x)."
      },
      {
        "subject": "Physics",
        "question": "Newton's second law gives F =",
        "options": [
          "mv",
          "ma",
          "m/a",
          "a/m"
        ],
        "answerIndex": 1,
        "explanation": "Force equals mass times acceleration (F=ma)."
      },
      {
        "subject": "Chemistry",
        "question": "Atomic number of oxygen is:",
        "options": [
          "6",
          "7",
          "8",
          "16"
        ],
        "answerIndex": 2,
        "explanation": "Oxygen has 8 protons, so atomic number is 8."
      },
      {
        "subject": "Chemistry",
        "question": "pH of a neutral solution at 25°C is:",
        "options": [
          "0",
          "7",
          "14",
          "1"
        ],
        "answerIndex": 1,
        "explanation": "Neutral water has pH 7 at 25°C."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "etea-engineering-computer-science-2026",
    "kind": "CENTRAL_TEST",
    "testCode": "ETEA",
    "title": "ETEA Engineering Entrance Test (Computer Science) 2026",
    "year": 2026,
    "session": "Annual",
    "track": "Computer Science",
    "conductingBody": "Educational Testing & Evaluation Agency (ETEA), Khyber Pakhtunkhwa",
    "applicableInstitutes": [
      "uet-peshawar",
      "uet-mardan",
      "university-of-engineering-and-applied-sciences-swat",
      "cecos-university-peshawar",
      "sarhad-university-peshawar",
      "city-university-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking)",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Physics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Computer Science",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "If f(x)=x^2-5x+6, then f(2) equals:?",
        "options": [
          "0",
          "1",
          "2",
          "-2"
        ],
        "answerIndex": 0,
        "explanation": "Substitute x=2: 4-10+6=0."
      },
      {
        "subject": "Physics",
        "question": "The SI unit of electric potential is:",
        "options": [
          "Ampere",
          "Volt",
          "Ohm",
          "Watt"
        ],
        "answerIndex": 1,
        "explanation": "Electric potential is measured in volts (Joule per Coulomb)."
      },
      {
        "subject": "English",
        "question": "Choose the correct synonym of 'abundant':",
        "options": [
          "Scarce",
          "Plentiful",
          "Tiny",
          "Hidden"
        ],
        "answerIndex": 1,
        "explanation": "Abundant means plentiful or more than enough."
      },
      {
        "subject": "Mathematics",
        "question": "Derivative of sin(x) with respect to x is:",
        "options": [
          "cos(x)",
          "-cos(x)",
          "sin(x)",
          "-sin(x)"
        ],
        "answerIndex": 0,
        "explanation": "d/dx sin(x)=cos(x)."
      },
      {
        "subject": "Physics",
        "question": "Newton's second law gives F =",
        "options": [
          "mv",
          "ma",
          "m/a",
          "a/m"
        ],
        "answerIndex": 1,
        "explanation": "Force equals mass times acceleration (F=ma)."
      },
      {
        "subject": "Computer Science",
        "question": "Binary of decimal 5 is:",
        "options": [
          "101",
          "110",
          "111",
          "100"
        ],
        "answerIndex": 0,
        "explanation": "5 = 4+1 = 101 in binary."
      },
      {
        "subject": "Computer Science",
        "question": "Which one is an input device?",
        "options": [
          "Monitor",
          "Printer",
          "Keyboard",
          "Speaker"
        ],
        "answerIndex": 2,
        "explanation": "Keyboard is used to input data into a computer."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "kmu-cat-2023",
    "kind": "CENTRAL_TEST",
    "testCode": "KMU-CAT",
    "title": "KMU-CAT Allied Health & Nursing 2023",
    "year": 2023,
    "session": "Annual",
    "track": "Allied Health",
    "conductingBody": "Khyber Medical University (KMU), Peshawar",
    "applicableInstitutes": [
      "kmu-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 90,
    "negativeMarking": "None (no negative marking)",
    "sections": [
      {
        "subject": "Biology",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Chemistry",
        "mcqs": 25,
        "marks": 25
      },
      {
        "subject": "Physics",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      },
      {
        "subject": "Islamiyat / Pak Studies",
        "mcqs": 5,
        "marks": 5
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Biology",
        "question": "The functional unit of kidney is:",
        "options": [
          "Neuron",
          "Nephron",
          "Alveolus",
          "Villus"
        ],
        "answerIndex": 1,
        "explanation": "Nephron filters blood and forms urine."
      },
      {
        "subject": "Chemistry",
        "question": "Which gas is most abundant in Earth's atmosphere?",
        "options": [
          "Oxygen",
          "Carbon dioxide",
          "Nitrogen",
          "Hydrogen"
        ],
        "answerIndex": 2,
        "explanation": "Nitrogen makes up about 78% of the atmosphere."
      },
      {
        "subject": "Physics",
        "question": "Speed is a _____ quantity.",
        "options": [
          "Vector",
          "Scalar",
          "Tensor",
          "None"
        ],
        "answerIndex": 1,
        "explanation": "Speed has magnitude only, so it is scalar."
      },
      {
        "subject": "English",
        "question": "Choose the correct spelling:",
        "options": [
          "Accomodation",
          "Accommodation",
          "Acommodation",
          "Accomadation"
        ],
        "answerIndex": 1,
        "explanation": "Accommodation has double c and double m."
      },
      {
        "subject": "Biology",
        "question": "Normal adult human blood pressure is approximately:",
        "options": [
          "90/60 mmHg",
          "120/80 mmHg",
          "160/100 mmHg",
          "80/40 mmHg"
        ],
        "answerIndex": 1,
        "explanation": "120/80 mmHg is the standard normal reference."
      },
      {
        "subject": "Chemistry",
        "question": "The chemical formula of water is:",
        "options": [
          "H2O2",
          "HO2",
          "H2O",
          "OH"
        ],
        "answerIndex": 2,
        "explanation": "Water is composed of two hydrogen atoms and one oxygen atom."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "kmu-cat-2024",
    "kind": "CENTRAL_TEST",
    "testCode": "KMU-CAT",
    "title": "KMU-CAT Allied Health & Nursing 2024",
    "year": 2024,
    "session": "Annual",
    "track": "Allied Health",
    "conductingBody": "Khyber Medical University (KMU), Peshawar",
    "applicableInstitutes": [
      "kmu-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 90,
    "negativeMarking": "None (no negative marking)",
    "sections": [
      {
        "subject": "Biology",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Chemistry",
        "mcqs": 25,
        "marks": 25
      },
      {
        "subject": "Physics",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      },
      {
        "subject": "Islamiyat / Pak Studies",
        "mcqs": 5,
        "marks": 5
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Biology",
        "question": "The functional unit of kidney is:",
        "options": [
          "Neuron",
          "Nephron",
          "Alveolus",
          "Villus"
        ],
        "answerIndex": 1,
        "explanation": "Nephron filters blood and forms urine."
      },
      {
        "subject": "Chemistry",
        "question": "Which gas is most abundant in Earth's atmosphere?",
        "options": [
          "Oxygen",
          "Carbon dioxide",
          "Nitrogen",
          "Hydrogen"
        ],
        "answerIndex": 2,
        "explanation": "Nitrogen makes up about 78% of the atmosphere."
      },
      {
        "subject": "Physics",
        "question": "Speed is a _____ quantity.",
        "options": [
          "Vector",
          "Scalar",
          "Tensor",
          "None"
        ],
        "answerIndex": 1,
        "explanation": "Speed has magnitude only, so it is scalar."
      },
      {
        "subject": "English",
        "question": "Choose the correct spelling:",
        "options": [
          "Accomodation",
          "Accommodation",
          "Acommodation",
          "Accomadation"
        ],
        "answerIndex": 1,
        "explanation": "Accommodation has double c and double m."
      },
      {
        "subject": "Biology",
        "question": "Normal adult human blood pressure is approximately:",
        "options": [
          "90/60 mmHg",
          "120/80 mmHg",
          "160/100 mmHg",
          "80/40 mmHg"
        ],
        "answerIndex": 1,
        "explanation": "120/80 mmHg is the standard normal reference."
      },
      {
        "subject": "Chemistry",
        "question": "The chemical formula of water is:",
        "options": [
          "H2O2",
          "HO2",
          "H2O",
          "OH"
        ],
        "answerIndex": 2,
        "explanation": "Water is composed of two hydrogen atoms and one oxygen atom."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "kmu-cat-2025",
    "kind": "CENTRAL_TEST",
    "testCode": "KMU-CAT",
    "title": "KMU-CAT Allied Health & Nursing 2025",
    "year": 2025,
    "session": "Annual",
    "track": "Allied Health",
    "conductingBody": "Khyber Medical University (KMU), Peshawar",
    "applicableInstitutes": [
      "kmu-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 90,
    "negativeMarking": "None (no negative marking)",
    "sections": [
      {
        "subject": "Biology",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Chemistry",
        "mcqs": 25,
        "marks": 25
      },
      {
        "subject": "Physics",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      },
      {
        "subject": "Islamiyat / Pak Studies",
        "mcqs": 5,
        "marks": 5
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Biology",
        "question": "The functional unit of kidney is:",
        "options": [
          "Neuron",
          "Nephron",
          "Alveolus",
          "Villus"
        ],
        "answerIndex": 1,
        "explanation": "Nephron filters blood and forms urine."
      },
      {
        "subject": "Chemistry",
        "question": "Which gas is most abundant in Earth's atmosphere?",
        "options": [
          "Oxygen",
          "Carbon dioxide",
          "Nitrogen",
          "Hydrogen"
        ],
        "answerIndex": 2,
        "explanation": "Nitrogen makes up about 78% of the atmosphere."
      },
      {
        "subject": "Physics",
        "question": "Speed is a _____ quantity.",
        "options": [
          "Vector",
          "Scalar",
          "Tensor",
          "None"
        ],
        "answerIndex": 1,
        "explanation": "Speed has magnitude only, so it is scalar."
      },
      {
        "subject": "English",
        "question": "Choose the correct spelling:",
        "options": [
          "Accomodation",
          "Accommodation",
          "Acommodation",
          "Accomadation"
        ],
        "answerIndex": 1,
        "explanation": "Accommodation has double c and double m."
      },
      {
        "subject": "Biology",
        "question": "Normal adult human blood pressure is approximately:",
        "options": [
          "90/60 mmHg",
          "120/80 mmHg",
          "160/100 mmHg",
          "80/40 mmHg"
        ],
        "answerIndex": 1,
        "explanation": "120/80 mmHg is the standard normal reference."
      },
      {
        "subject": "Chemistry",
        "question": "The chemical formula of water is:",
        "options": [
          "H2O2",
          "HO2",
          "H2O",
          "OH"
        ],
        "answerIndex": 2,
        "explanation": "Water is composed of two hydrogen atoms and one oxygen atom."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "kmu-cat-2026",
    "kind": "CENTRAL_TEST",
    "testCode": "KMU-CAT",
    "title": "KMU-CAT Allied Health & Nursing 2026",
    "year": 2026,
    "session": "Annual",
    "track": "Allied Health",
    "conductingBody": "Khyber Medical University (KMU), Peshawar",
    "applicableInstitutes": [
      "kmu-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 90,
    "negativeMarking": "None (no negative marking)",
    "sections": [
      {
        "subject": "Biology",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Chemistry",
        "mcqs": 25,
        "marks": 25
      },
      {
        "subject": "Physics",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      },
      {
        "subject": "Islamiyat / Pak Studies",
        "mcqs": 5,
        "marks": 5
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Biology",
        "question": "The functional unit of kidney is:",
        "options": [
          "Neuron",
          "Nephron",
          "Alveolus",
          "Villus"
        ],
        "answerIndex": 1,
        "explanation": "Nephron filters blood and forms urine."
      },
      {
        "subject": "Chemistry",
        "question": "Which gas is most abundant in Earth's atmosphere?",
        "options": [
          "Oxygen",
          "Carbon dioxide",
          "Nitrogen",
          "Hydrogen"
        ],
        "answerIndex": 2,
        "explanation": "Nitrogen makes up about 78% of the atmosphere."
      },
      {
        "subject": "Physics",
        "question": "Speed is a _____ quantity.",
        "options": [
          "Vector",
          "Scalar",
          "Tensor",
          "None"
        ],
        "answerIndex": 1,
        "explanation": "Speed has magnitude only, so it is scalar."
      },
      {
        "subject": "English",
        "question": "Choose the correct spelling:",
        "options": [
          "Accomodation",
          "Accommodation",
          "Acommodation",
          "Accomadation"
        ],
        "answerIndex": 1,
        "explanation": "Accommodation has double c and double m."
      },
      {
        "subject": "Biology",
        "question": "Normal adult human blood pressure is approximately:",
        "options": [
          "90/60 mmHg",
          "120/80 mmHg",
          "160/100 mmHg",
          "80/40 mmHg"
        ],
        "answerIndex": 1,
        "explanation": "120/80 mmHg is the standard normal reference."
      },
      {
        "subject": "Chemistry",
        "question": "The chemical formula of water is:",
        "options": [
          "H2O2",
          "HO2",
          "H2O",
          "OH"
        ],
        "answerIndex": 2,
        "explanation": "Water is composed of two hydrogen atoms and one oxygen atom."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "mdcat-kpk-2023",
    "kind": "CENTRAL_TEST",
    "testCode": "MDCAT",
    "title": "MDCAT KPK (PMDC/ETEA) 2023",
    "year": 2023,
    "session": "Annual",
    "track": "Medical",
    "conductingBody": "PMDC / ETEA (Khyber Pakhtunkhwa)",
    "applicableInstitutes": [
      "kmu-peshawar"
    ],
    "totalMcqs": 200,
    "totalMarks": 200,
    "durationMinutes": 210,
    "negativeMarking": "As per PMDC policy for the year (verify on official portal).",
    "sections": [
      {
        "subject": "Biology",
        "mcqs": 68,
        "marks": 68
      },
      {
        "subject": "Chemistry",
        "mcqs": 54,
        "marks": 54
      },
      {
        "subject": "Physics",
        "mcqs": 54,
        "marks": 54
      },
      {
        "subject": "English",
        "mcqs": 18,
        "marks": 18
      },
      {
        "subject": "Logical Reasoning",
        "mcqs": 6,
        "marks": 6
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Biology",
        "question": "Mitochondria are known as:",
        "options": [
          "Powerhouse of cell",
          "Brain of cell",
          "Suicide bags",
          "Protein factory"
        ],
        "answerIndex": 0,
        "explanation": "Mitochondria produce ATP through respiration."
      },
      {
        "subject": "Chemistry",
        "question": "The bond in NaCl is:",
        "options": [
          "Covalent",
          "Ionic",
          "Metallic",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "Sodium transfers an electron to chlorine forming an ionic bond."
      },
      {
        "subject": "Physics",
        "question": "Unit of frequency is:",
        "options": [
          "Newton",
          "Hertz",
          "Joule",
          "Pascal"
        ],
        "answerIndex": 1,
        "explanation": "Frequency is measured in Hertz (cycles per second)."
      },
      {
        "subject": "English",
        "question": "Antonym of 'transparent' is:",
        "options": [
          "Clear",
          "Opaque",
          "Bright",
          "Visible"
        ],
        "answerIndex": 1,
        "explanation": "Opaque means not allowing light to pass through."
      },
      {
        "subject": "Logical Reasoning",
        "question": "If all roses are flowers and some flowers fade quickly, which is certain?",
        "options": [
          "All roses fade quickly",
          "Some roses fade quickly",
          "Some flowers are roses",
          "No rose fades quickly"
        ],
        "answerIndex": 2,
        "explanation": "The statements guarantee only that some flowers are roses."
      },
      {
        "subject": "Biology",
        "question": "DNA replication is:",
        "options": [
          "Conservative",
          "Semi-conservative",
          "Dispersive",
          "Random"
        ],
        "answerIndex": 1,
        "explanation": "Each new DNA molecule keeps one original strand (semi-conservative)."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "mdcat-kpk-2024",
    "kind": "CENTRAL_TEST",
    "testCode": "MDCAT",
    "title": "MDCAT KPK (PMDC/ETEA) 2024",
    "year": 2024,
    "session": "Annual",
    "track": "Medical",
    "conductingBody": "PMDC / ETEA (Khyber Pakhtunkhwa)",
    "applicableInstitutes": [
      "kmu-peshawar"
    ],
    "totalMcqs": 200,
    "totalMarks": 200,
    "durationMinutes": 210,
    "negativeMarking": "As per PMDC policy for the year (verify on official portal).",
    "sections": [
      {
        "subject": "Biology",
        "mcqs": 68,
        "marks": 68
      },
      {
        "subject": "Chemistry",
        "mcqs": 54,
        "marks": 54
      },
      {
        "subject": "Physics",
        "mcqs": 54,
        "marks": 54
      },
      {
        "subject": "English",
        "mcqs": 18,
        "marks": 18
      },
      {
        "subject": "Logical Reasoning",
        "mcqs": 6,
        "marks": 6
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Biology",
        "question": "Mitochondria are known as:",
        "options": [
          "Powerhouse of cell",
          "Brain of cell",
          "Suicide bags",
          "Protein factory"
        ],
        "answerIndex": 0,
        "explanation": "Mitochondria produce ATP through respiration."
      },
      {
        "subject": "Chemistry",
        "question": "The bond in NaCl is:",
        "options": [
          "Covalent",
          "Ionic",
          "Metallic",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "Sodium transfers an electron to chlorine forming an ionic bond."
      },
      {
        "subject": "Physics",
        "question": "Unit of frequency is:",
        "options": [
          "Newton",
          "Hertz",
          "Joule",
          "Pascal"
        ],
        "answerIndex": 1,
        "explanation": "Frequency is measured in Hertz (cycles per second)."
      },
      {
        "subject": "English",
        "question": "Antonym of 'transparent' is:",
        "options": [
          "Clear",
          "Opaque",
          "Bright",
          "Visible"
        ],
        "answerIndex": 1,
        "explanation": "Opaque means not allowing light to pass through."
      },
      {
        "subject": "Logical Reasoning",
        "question": "If all roses are flowers and some flowers fade quickly, which is certain?",
        "options": [
          "All roses fade quickly",
          "Some roses fade quickly",
          "Some flowers are roses",
          "No rose fades quickly"
        ],
        "answerIndex": 2,
        "explanation": "The statements guarantee only that some flowers are roses."
      },
      {
        "subject": "Biology",
        "question": "DNA replication is:",
        "options": [
          "Conservative",
          "Semi-conservative",
          "Dispersive",
          "Random"
        ],
        "answerIndex": 1,
        "explanation": "Each new DNA molecule keeps one original strand (semi-conservative)."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "mdcat-kpk-2025",
    "kind": "CENTRAL_TEST",
    "testCode": "MDCAT",
    "title": "MDCAT KPK (PMDC/ETEA) 2025",
    "year": 2025,
    "session": "Annual",
    "track": "Medical",
    "conductingBody": "PMDC / ETEA (Khyber Pakhtunkhwa)",
    "applicableInstitutes": [
      "kmu-peshawar"
    ],
    "totalMcqs": 200,
    "totalMarks": 200,
    "durationMinutes": 210,
    "negativeMarking": "As per PMDC policy for the year (verify on official portal).",
    "sections": [
      {
        "subject": "Biology",
        "mcqs": 68,
        "marks": 68
      },
      {
        "subject": "Chemistry",
        "mcqs": 54,
        "marks": 54
      },
      {
        "subject": "Physics",
        "mcqs": 54,
        "marks": 54
      },
      {
        "subject": "English",
        "mcqs": 18,
        "marks": 18
      },
      {
        "subject": "Logical Reasoning",
        "mcqs": 6,
        "marks": 6
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Biology",
        "question": "Mitochondria are known as:",
        "options": [
          "Powerhouse of cell",
          "Brain of cell",
          "Suicide bags",
          "Protein factory"
        ],
        "answerIndex": 0,
        "explanation": "Mitochondria produce ATP through respiration."
      },
      {
        "subject": "Chemistry",
        "question": "The bond in NaCl is:",
        "options": [
          "Covalent",
          "Ionic",
          "Metallic",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "Sodium transfers an electron to chlorine forming an ionic bond."
      },
      {
        "subject": "Physics",
        "question": "Unit of frequency is:",
        "options": [
          "Newton",
          "Hertz",
          "Joule",
          "Pascal"
        ],
        "answerIndex": 1,
        "explanation": "Frequency is measured in Hertz (cycles per second)."
      },
      {
        "subject": "English",
        "question": "Antonym of 'transparent' is:",
        "options": [
          "Clear",
          "Opaque",
          "Bright",
          "Visible"
        ],
        "answerIndex": 1,
        "explanation": "Opaque means not allowing light to pass through."
      },
      {
        "subject": "Logical Reasoning",
        "question": "If all roses are flowers and some flowers fade quickly, which is certain?",
        "options": [
          "All roses fade quickly",
          "Some roses fade quickly",
          "Some flowers are roses",
          "No rose fades quickly"
        ],
        "answerIndex": 2,
        "explanation": "The statements guarantee only that some flowers are roses."
      },
      {
        "subject": "Biology",
        "question": "DNA replication is:",
        "options": [
          "Conservative",
          "Semi-conservative",
          "Dispersive",
          "Random"
        ],
        "answerIndex": 1,
        "explanation": "Each new DNA molecule keeps one original strand (semi-conservative)."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "mdcat-kpk-2026",
    "kind": "CENTRAL_TEST",
    "testCode": "MDCAT",
    "title": "MDCAT KPK (PMDC/ETEA) 2026",
    "year": 2026,
    "session": "Annual",
    "track": "Medical",
    "conductingBody": "PMDC / ETEA (Khyber Pakhtunkhwa)",
    "applicableInstitutes": [
      "kmu-peshawar"
    ],
    "totalMcqs": 200,
    "totalMarks": 200,
    "durationMinutes": 210,
    "negativeMarking": "As per PMDC policy for the year (verify on official portal).",
    "sections": [
      {
        "subject": "Biology",
        "mcqs": 68,
        "marks": 68
      },
      {
        "subject": "Chemistry",
        "mcqs": 54,
        "marks": 54
      },
      {
        "subject": "Physics",
        "mcqs": 54,
        "marks": 54
      },
      {
        "subject": "English",
        "mcqs": 18,
        "marks": 18
      },
      {
        "subject": "Logical Reasoning",
        "mcqs": 6,
        "marks": 6
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Biology",
        "question": "Mitochondria are known as:",
        "options": [
          "Powerhouse of cell",
          "Brain of cell",
          "Suicide bags",
          "Protein factory"
        ],
        "answerIndex": 0,
        "explanation": "Mitochondria produce ATP through respiration."
      },
      {
        "subject": "Chemistry",
        "question": "The bond in NaCl is:",
        "options": [
          "Covalent",
          "Ionic",
          "Metallic",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "Sodium transfers an electron to chlorine forming an ionic bond."
      },
      {
        "subject": "Physics",
        "question": "Unit of frequency is:",
        "options": [
          "Newton",
          "Hertz",
          "Joule",
          "Pascal"
        ],
        "answerIndex": 1,
        "explanation": "Frequency is measured in Hertz (cycles per second)."
      },
      {
        "subject": "English",
        "question": "Antonym of 'transparent' is:",
        "options": [
          "Clear",
          "Opaque",
          "Bright",
          "Visible"
        ],
        "answerIndex": 1,
        "explanation": "Opaque means not allowing light to pass through."
      },
      {
        "subject": "Logical Reasoning",
        "question": "If all roses are flowers and some flowers fade quickly, which is certain?",
        "options": [
          "All roses fade quickly",
          "Some roses fade quickly",
          "Some flowers are roses",
          "No rose fades quickly"
        ],
        "answerIndex": 2,
        "explanation": "The statements guarantee only that some flowers are roses."
      },
      {
        "subject": "Biology",
        "question": "DNA replication is:",
        "options": [
          "Conservative",
          "Semi-conservative",
          "Dispersive",
          "Random"
        ],
        "answerIndex": 1,
        "explanation": "Each new DNA molecule keeps one original strand (semi-conservative)."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "nts-nat-ie-2024",
    "kind": "CENTRAL_TEST",
    "testCode": "NTS-NAT",
    "title": "NTS NAT-IE 2024 (Engineering)",
    "year": 2024,
    "session": "Roll-Series",
    "track": "Engineering",
    "conductingBody": "National Testing Service (NTS)",
    "applicableInstitutes": [
      "uet-peshawar",
      "fast-university-peshawar",
      "cecos-university-peshawar"
    ],
    "totalMcqs": 90,
    "totalMarks": 90,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking; verify current NTS policy).",
    "sections": [
      {
        "subject": "Verbal",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Quantitative",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Subject Portion (Physics/Math/subject mix)",
        "mcqs": 30,
        "marks": 30
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Verbal",
        "question": "Synonym of 'rapid' is:",
        "options": [
          "Slow",
          "Swift",
          "Weak",
          "Dull"
        ],
        "answerIndex": 1,
        "explanation": "Rapid means fast/swift."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "If A>B and B>C, then:",
        "options": [
          "A<C",
          "A>C",
          "A=C",
          "Cannot determine"
        ],
        "answerIndex": 1,
        "explanation": "Transitive property: A is greater than C."
      },
      {
        "subject": "Quantitative",
        "question": "20% of 250 is:",
        "options": [
          "25",
          "40",
          "50",
          "60"
        ],
        "answerIndex": 2,
        "explanation": "(20/100)*250 = 50."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Complete the series: 2, 4, 8, 16, __",
        "options": [
          "18",
          "24",
          "32",
          "20"
        ],
        "answerIndex": 2,
        "explanation": "Each term doubles: 16*2=32."
      },
      {
        "subject": "Verbal",
        "question": "Antonym of 'expand' is:",
        "options": [
          "Grow",
          "Contract",
          "Increase",
          "Stretch"
        ],
        "answerIndex": 1,
        "explanation": "Contract is the opposite of expand."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "nts-nat-ics-2024",
    "kind": "CENTRAL_TEST",
    "testCode": "NTS-NAT",
    "title": "NTS NAT-ICS 2024 (Computer Science)",
    "year": 2024,
    "session": "Roll-Series",
    "track": "Computer Science",
    "conductingBody": "National Testing Service (NTS)",
    "applicableInstitutes": [
      "fast-university-peshawar",
      "comsats-university-abbottabad",
      "imsciences-peshawar",
      "awkum-mardan"
    ],
    "totalMcqs": 90,
    "totalMarks": 90,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking; verify current NTS policy).",
    "sections": [
      {
        "subject": "Verbal",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Quantitative",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Subject Portion (Computer/Math/Physics mix)",
        "mcqs": 30,
        "marks": 30
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Verbal",
        "question": "Synonym of 'rapid' is:",
        "options": [
          "Slow",
          "Swift",
          "Weak",
          "Dull"
        ],
        "answerIndex": 1,
        "explanation": "Rapid means fast/swift."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "If A>B and B>C, then:",
        "options": [
          "A<C",
          "A>C",
          "A=C",
          "Cannot determine"
        ],
        "answerIndex": 1,
        "explanation": "Transitive property: A is greater than C."
      },
      {
        "subject": "Quantitative",
        "question": "20% of 250 is:",
        "options": [
          "25",
          "40",
          "50",
          "60"
        ],
        "answerIndex": 2,
        "explanation": "(20/100)*250 = 50."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Complete the series: 2, 4, 8, 16, __",
        "options": [
          "18",
          "24",
          "32",
          "20"
        ],
        "answerIndex": 2,
        "explanation": "Each term doubles: 16*2=32."
      },
      {
        "subject": "Verbal",
        "question": "Antonym of 'expand' is:",
        "options": [
          "Grow",
          "Contract",
          "Increase",
          "Stretch"
        ],
        "answerIndex": 1,
        "explanation": "Contract is the opposite of expand."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "nts-nat-im-2024",
    "kind": "CENTRAL_TEST",
    "testCode": "NTS-NAT",
    "title": "NTS NAT-IM 2024 (Medical/Allied)",
    "year": 2024,
    "session": "Roll-Series",
    "track": "Medical/Allied",
    "conductingBody": "National Testing Service (NTS)",
    "applicableInstitutes": [
      "awkum-mardan",
      "university-of-peshawar"
    ],
    "totalMcqs": 90,
    "totalMarks": 90,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking; verify current NTS policy).",
    "sections": [
      {
        "subject": "Verbal",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Quantitative",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Subject Portion (Biology/Chemistry/Physics mix)",
        "mcqs": 30,
        "marks": 30
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Verbal",
        "question": "Synonym of 'rapid' is:",
        "options": [
          "Slow",
          "Swift",
          "Weak",
          "Dull"
        ],
        "answerIndex": 1,
        "explanation": "Rapid means fast/swift."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "If A>B and B>C, then:",
        "options": [
          "A<C",
          "A>C",
          "A=C",
          "Cannot determine"
        ],
        "answerIndex": 1,
        "explanation": "Transitive property: A is greater than C."
      },
      {
        "subject": "Quantitative",
        "question": "20% of 250 is:",
        "options": [
          "25",
          "40",
          "50",
          "60"
        ],
        "answerIndex": 2,
        "explanation": "(20/100)*250 = 50."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Complete the series: 2, 4, 8, 16, __",
        "options": [
          "18",
          "24",
          "32",
          "20"
        ],
        "answerIndex": 2,
        "explanation": "Each term doubles: 16*2=32."
      },
      {
        "subject": "Verbal",
        "question": "Antonym of 'expand' is:",
        "options": [
          "Grow",
          "Contract",
          "Increase",
          "Stretch"
        ],
        "answerIndex": 1,
        "explanation": "Contract is the opposite of expand."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "nts-nat-icom-2024",
    "kind": "CENTRAL_TEST",
    "testCode": "NTS-NAT",
    "title": "NTS NAT-ICOM 2024 (Business)",
    "year": 2024,
    "session": "Roll-Series",
    "track": "Business",
    "conductingBody": "National Testing Service (NTS)",
    "applicableInstitutes": [
      "imsciences-peshawar",
      "cecos-university-peshawar",
      "iqra-national-university-peshawar"
    ],
    "totalMcqs": 90,
    "totalMarks": 90,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking; verify current NTS policy).",
    "sections": [
      {
        "subject": "Verbal",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Quantitative",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Subject Portion (Commerce/Math/Economics mix)",
        "mcqs": 30,
        "marks": 30
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Verbal",
        "question": "Synonym of 'rapid' is:",
        "options": [
          "Slow",
          "Swift",
          "Weak",
          "Dull"
        ],
        "answerIndex": 1,
        "explanation": "Rapid means fast/swift."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "If A>B and B>C, then:",
        "options": [
          "A<C",
          "A>C",
          "A=C",
          "Cannot determine"
        ],
        "answerIndex": 1,
        "explanation": "Transitive property: A is greater than C."
      },
      {
        "subject": "Quantitative",
        "question": "20% of 250 is:",
        "options": [
          "25",
          "40",
          "50",
          "60"
        ],
        "answerIndex": 2,
        "explanation": "(20/100)*250 = 50."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Complete the series: 2, 4, 8, 16, __",
        "options": [
          "18",
          "24",
          "32",
          "20"
        ],
        "answerIndex": 2,
        "explanation": "Each term doubles: 16*2=32."
      },
      {
        "subject": "Verbal",
        "question": "Antonym of 'expand' is:",
        "options": [
          "Grow",
          "Contract",
          "Increase",
          "Stretch"
        ],
        "answerIndex": 1,
        "explanation": "Contract is the opposite of expand."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "nts-nat-ie-2025",
    "kind": "CENTRAL_TEST",
    "testCode": "NTS-NAT",
    "title": "NTS NAT-IE 2025 (Engineering)",
    "year": 2025,
    "session": "Roll-Series",
    "track": "Engineering",
    "conductingBody": "National Testing Service (NTS)",
    "applicableInstitutes": [
      "uet-peshawar",
      "fast-university-peshawar",
      "cecos-university-peshawar"
    ],
    "totalMcqs": 90,
    "totalMarks": 90,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking; verify current NTS policy).",
    "sections": [
      {
        "subject": "Verbal",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Quantitative",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Subject Portion (Physics/Math/subject mix)",
        "mcqs": 30,
        "marks": 30
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Verbal",
        "question": "Synonym of 'rapid' is:",
        "options": [
          "Slow",
          "Swift",
          "Weak",
          "Dull"
        ],
        "answerIndex": 1,
        "explanation": "Rapid means fast/swift."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "If A>B and B>C, then:",
        "options": [
          "A<C",
          "A>C",
          "A=C",
          "Cannot determine"
        ],
        "answerIndex": 1,
        "explanation": "Transitive property: A is greater than C."
      },
      {
        "subject": "Quantitative",
        "question": "20% of 250 is:",
        "options": [
          "25",
          "40",
          "50",
          "60"
        ],
        "answerIndex": 2,
        "explanation": "(20/100)*250 = 50."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Complete the series: 2, 4, 8, 16, __",
        "options": [
          "18",
          "24",
          "32",
          "20"
        ],
        "answerIndex": 2,
        "explanation": "Each term doubles: 16*2=32."
      },
      {
        "subject": "Verbal",
        "question": "Antonym of 'expand' is:",
        "options": [
          "Grow",
          "Contract",
          "Increase",
          "Stretch"
        ],
        "answerIndex": 1,
        "explanation": "Contract is the opposite of expand."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "nts-nat-ics-2025",
    "kind": "CENTRAL_TEST",
    "testCode": "NTS-NAT",
    "title": "NTS NAT-ICS 2025 (Computer Science)",
    "year": 2025,
    "session": "Roll-Series",
    "track": "Computer Science",
    "conductingBody": "National Testing Service (NTS)",
    "applicableInstitutes": [
      "fast-university-peshawar",
      "comsats-university-abbottabad",
      "imsciences-peshawar",
      "awkum-mardan"
    ],
    "totalMcqs": 90,
    "totalMarks": 90,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking; verify current NTS policy).",
    "sections": [
      {
        "subject": "Verbal",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Quantitative",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Subject Portion (Computer/Math/Physics mix)",
        "mcqs": 30,
        "marks": 30
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Verbal",
        "question": "Synonym of 'rapid' is:",
        "options": [
          "Slow",
          "Swift",
          "Weak",
          "Dull"
        ],
        "answerIndex": 1,
        "explanation": "Rapid means fast/swift."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "If A>B and B>C, then:",
        "options": [
          "A<C",
          "A>C",
          "A=C",
          "Cannot determine"
        ],
        "answerIndex": 1,
        "explanation": "Transitive property: A is greater than C."
      },
      {
        "subject": "Quantitative",
        "question": "20% of 250 is:",
        "options": [
          "25",
          "40",
          "50",
          "60"
        ],
        "answerIndex": 2,
        "explanation": "(20/100)*250 = 50."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Complete the series: 2, 4, 8, 16, __",
        "options": [
          "18",
          "24",
          "32",
          "20"
        ],
        "answerIndex": 2,
        "explanation": "Each term doubles: 16*2=32."
      },
      {
        "subject": "Verbal",
        "question": "Antonym of 'expand' is:",
        "options": [
          "Grow",
          "Contract",
          "Increase",
          "Stretch"
        ],
        "answerIndex": 1,
        "explanation": "Contract is the opposite of expand."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "nts-nat-im-2025",
    "kind": "CENTRAL_TEST",
    "testCode": "NTS-NAT",
    "title": "NTS NAT-IM 2025 (Medical/Allied)",
    "year": 2025,
    "session": "Roll-Series",
    "track": "Medical/Allied",
    "conductingBody": "National Testing Service (NTS)",
    "applicableInstitutes": [
      "awkum-mardan",
      "university-of-peshawar"
    ],
    "totalMcqs": 90,
    "totalMarks": 90,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking; verify current NTS policy).",
    "sections": [
      {
        "subject": "Verbal",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Quantitative",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Subject Portion (Biology/Chemistry/Physics mix)",
        "mcqs": 30,
        "marks": 30
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Verbal",
        "question": "Synonym of 'rapid' is:",
        "options": [
          "Slow",
          "Swift",
          "Weak",
          "Dull"
        ],
        "answerIndex": 1,
        "explanation": "Rapid means fast/swift."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "If A>B and B>C, then:",
        "options": [
          "A<C",
          "A>C",
          "A=C",
          "Cannot determine"
        ],
        "answerIndex": 1,
        "explanation": "Transitive property: A is greater than C."
      },
      {
        "subject": "Quantitative",
        "question": "20% of 250 is:",
        "options": [
          "25",
          "40",
          "50",
          "60"
        ],
        "answerIndex": 2,
        "explanation": "(20/100)*250 = 50."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Complete the series: 2, 4, 8, 16, __",
        "options": [
          "18",
          "24",
          "32",
          "20"
        ],
        "answerIndex": 2,
        "explanation": "Each term doubles: 16*2=32."
      },
      {
        "subject": "Verbal",
        "question": "Antonym of 'expand' is:",
        "options": [
          "Grow",
          "Contract",
          "Increase",
          "Stretch"
        ],
        "answerIndex": 1,
        "explanation": "Contract is the opposite of expand."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "nts-nat-icom-2025",
    "kind": "CENTRAL_TEST",
    "testCode": "NTS-NAT",
    "title": "NTS NAT-ICOM 2025 (Business)",
    "year": 2025,
    "session": "Roll-Series",
    "track": "Business",
    "conductingBody": "National Testing Service (NTS)",
    "applicableInstitutes": [
      "imsciences-peshawar",
      "cecos-university-peshawar",
      "iqra-national-university-peshawar"
    ],
    "totalMcqs": 90,
    "totalMarks": 90,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking; verify current NTS policy).",
    "sections": [
      {
        "subject": "Verbal",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Quantitative",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Subject Portion (Commerce/Math/Economics mix)",
        "mcqs": 30,
        "marks": 30
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Verbal",
        "question": "Synonym of 'rapid' is:",
        "options": [
          "Slow",
          "Swift",
          "Weak",
          "Dull"
        ],
        "answerIndex": 1,
        "explanation": "Rapid means fast/swift."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "If A>B and B>C, then:",
        "options": [
          "A<C",
          "A>C",
          "A=C",
          "Cannot determine"
        ],
        "answerIndex": 1,
        "explanation": "Transitive property: A is greater than C."
      },
      {
        "subject": "Quantitative",
        "question": "20% of 250 is:",
        "options": [
          "25",
          "40",
          "50",
          "60"
        ],
        "answerIndex": 2,
        "explanation": "(20/100)*250 = 50."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Complete the series: 2, 4, 8, 16, __",
        "options": [
          "18",
          "24",
          "32",
          "20"
        ],
        "answerIndex": 2,
        "explanation": "Each term doubles: 16*2=32."
      },
      {
        "subject": "Verbal",
        "question": "Antonym of 'expand' is:",
        "options": [
          "Grow",
          "Contract",
          "Increase",
          "Stretch"
        ],
        "answerIndex": 1,
        "explanation": "Contract is the opposite of expand."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "nts-nat-ie-2026",
    "kind": "CENTRAL_TEST",
    "testCode": "NTS-NAT",
    "title": "NTS NAT-IE 2026 (Engineering)",
    "year": 2026,
    "session": "Roll-Series",
    "track": "Engineering",
    "conductingBody": "National Testing Service (NTS)",
    "applicableInstitutes": [
      "uet-peshawar",
      "fast-university-peshawar",
      "cecos-university-peshawar"
    ],
    "totalMcqs": 90,
    "totalMarks": 90,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking; verify current NTS policy).",
    "sections": [
      {
        "subject": "Verbal",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Quantitative",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Subject Portion (Physics/Math/subject mix)",
        "mcqs": 30,
        "marks": 30
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Verbal",
        "question": "Synonym of 'rapid' is:",
        "options": [
          "Slow",
          "Swift",
          "Weak",
          "Dull"
        ],
        "answerIndex": 1,
        "explanation": "Rapid means fast/swift."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "If A>B and B>C, then:",
        "options": [
          "A<C",
          "A>C",
          "A=C",
          "Cannot determine"
        ],
        "answerIndex": 1,
        "explanation": "Transitive property: A is greater than C."
      },
      {
        "subject": "Quantitative",
        "question": "20% of 250 is:",
        "options": [
          "25",
          "40",
          "50",
          "60"
        ],
        "answerIndex": 2,
        "explanation": "(20/100)*250 = 50."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Complete the series: 2, 4, 8, 16, __",
        "options": [
          "18",
          "24",
          "32",
          "20"
        ],
        "answerIndex": 2,
        "explanation": "Each term doubles: 16*2=32."
      },
      {
        "subject": "Verbal",
        "question": "Antonym of 'expand' is:",
        "options": [
          "Grow",
          "Contract",
          "Increase",
          "Stretch"
        ],
        "answerIndex": 1,
        "explanation": "Contract is the opposite of expand."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "nts-nat-ics-2026",
    "kind": "CENTRAL_TEST",
    "testCode": "NTS-NAT",
    "title": "NTS NAT-ICS 2026 (Computer Science)",
    "year": 2026,
    "session": "Roll-Series",
    "track": "Computer Science",
    "conductingBody": "National Testing Service (NTS)",
    "applicableInstitutes": [
      "fast-university-peshawar",
      "comsats-university-abbottabad",
      "imsciences-peshawar",
      "awkum-mardan"
    ],
    "totalMcqs": 90,
    "totalMarks": 90,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking; verify current NTS policy).",
    "sections": [
      {
        "subject": "Verbal",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Quantitative",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Subject Portion (Computer/Math/Physics mix)",
        "mcqs": 30,
        "marks": 30
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Verbal",
        "question": "Synonym of 'rapid' is:",
        "options": [
          "Slow",
          "Swift",
          "Weak",
          "Dull"
        ],
        "answerIndex": 1,
        "explanation": "Rapid means fast/swift."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "If A>B and B>C, then:",
        "options": [
          "A<C",
          "A>C",
          "A=C",
          "Cannot determine"
        ],
        "answerIndex": 1,
        "explanation": "Transitive property: A is greater than C."
      },
      {
        "subject": "Quantitative",
        "question": "20% of 250 is:",
        "options": [
          "25",
          "40",
          "50",
          "60"
        ],
        "answerIndex": 2,
        "explanation": "(20/100)*250 = 50."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Complete the series: 2, 4, 8, 16, __",
        "options": [
          "18",
          "24",
          "32",
          "20"
        ],
        "answerIndex": 2,
        "explanation": "Each term doubles: 16*2=32."
      },
      {
        "subject": "Verbal",
        "question": "Antonym of 'expand' is:",
        "options": [
          "Grow",
          "Contract",
          "Increase",
          "Stretch"
        ],
        "answerIndex": 1,
        "explanation": "Contract is the opposite of expand."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "nts-nat-im-2026",
    "kind": "CENTRAL_TEST",
    "testCode": "NTS-NAT",
    "title": "NTS NAT-IM 2026 (Medical/Allied)",
    "year": 2026,
    "session": "Roll-Series",
    "track": "Medical/Allied",
    "conductingBody": "National Testing Service (NTS)",
    "applicableInstitutes": [
      "awkum-mardan",
      "university-of-peshawar"
    ],
    "totalMcqs": 90,
    "totalMarks": 90,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking; verify current NTS policy).",
    "sections": [
      {
        "subject": "Verbal",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Quantitative",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Subject Portion (Biology/Chemistry/Physics mix)",
        "mcqs": 30,
        "marks": 30
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Verbal",
        "question": "Synonym of 'rapid' is:",
        "options": [
          "Slow",
          "Swift",
          "Weak",
          "Dull"
        ],
        "answerIndex": 1,
        "explanation": "Rapid means fast/swift."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "If A>B and B>C, then:",
        "options": [
          "A<C",
          "A>C",
          "A=C",
          "Cannot determine"
        ],
        "answerIndex": 1,
        "explanation": "Transitive property: A is greater than C."
      },
      {
        "subject": "Quantitative",
        "question": "20% of 250 is:",
        "options": [
          "25",
          "40",
          "50",
          "60"
        ],
        "answerIndex": 2,
        "explanation": "(20/100)*250 = 50."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Complete the series: 2, 4, 8, 16, __",
        "options": [
          "18",
          "24",
          "32",
          "20"
        ],
        "answerIndex": 2,
        "explanation": "Each term doubles: 16*2=32."
      },
      {
        "subject": "Verbal",
        "question": "Antonym of 'expand' is:",
        "options": [
          "Grow",
          "Contract",
          "Increase",
          "Stretch"
        ],
        "answerIndex": 1,
        "explanation": "Contract is the opposite of expand."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "nts-nat-icom-2026",
    "kind": "CENTRAL_TEST",
    "testCode": "NTS-NAT",
    "title": "NTS NAT-ICOM 2026 (Business)",
    "year": 2026,
    "session": "Roll-Series",
    "track": "Business",
    "conductingBody": "National Testing Service (NTS)",
    "applicableInstitutes": [
      "imsciences-peshawar",
      "cecos-university-peshawar",
      "iqra-national-university-peshawar"
    ],
    "totalMcqs": 90,
    "totalMarks": 90,
    "durationMinutes": 120,
    "negativeMarking": "None (no negative marking; verify current NTS policy).",
    "sections": [
      {
        "subject": "Verbal",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Quantitative",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Subject Portion (Commerce/Math/Economics mix)",
        "mcqs": 30,
        "marks": 30
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Verbal",
        "question": "Synonym of 'rapid' is:",
        "options": [
          "Slow",
          "Swift",
          "Weak",
          "Dull"
        ],
        "answerIndex": 1,
        "explanation": "Rapid means fast/swift."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "If A>B and B>C, then:",
        "options": [
          "A<C",
          "A>C",
          "A=C",
          "Cannot determine"
        ],
        "answerIndex": 1,
        "explanation": "Transitive property: A is greater than C."
      },
      {
        "subject": "Quantitative",
        "question": "20% of 250 is:",
        "options": [
          "25",
          "40",
          "50",
          "60"
        ],
        "answerIndex": 2,
        "explanation": "(20/100)*250 = 50."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Complete the series: 2, 4, 8, 16, __",
        "options": [
          "18",
          "24",
          "32",
          "20"
        ],
        "answerIndex": 2,
        "explanation": "Each term doubles: 16*2=32."
      },
      {
        "subject": "Verbal",
        "question": "Antonym of 'expand' is:",
        "options": [
          "Grow",
          "Contract",
          "Increase",
          "Stretch"
        ],
        "answerIndex": 1,
        "explanation": "Contract is the opposite of expand."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "fast-nuces-peshawar-test-2025",
    "kind": "UNIVERSITY_TEST",
    "testCode": null,
    "title": "FAST-NU Peshawar Admission Test 2025",
    "year": 2025,
    "session": "Annual",
    "track": "Computer Science",
    "conductingBody": "FAST National University (Peshawar Campus)",
    "applicableInstitutes": [
      "fast-university-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 120,
    "negativeMarking": "-1 for wrong answer (negative marking applies; verify current policy).",
    "sections": [
      {
        "subject": "Advanced Mathematics",
        "mcqs": 50,
        "marks": 50
      },
      {
        "subject": "Basic Mathematics",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "IQ / Analytical",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Advanced Mathematics",
        "question": "If x^2=49 then x =",
        "options": [
          "+7 only",
          "-7 only",
          "+7 or -7",
          "0"
        ],
        "answerIndex": 2,
        "explanation": "Square root gives both positive and negative roots."
      },
      {
        "subject": "Basic Mathematics",
        "question": "15% of 200 =",
        "options": [
          "15",
          "20",
          "30",
          "25"
        ],
        "answerIndex": 2,
        "explanation": "0.15*200=30."
      },
      {
        "subject": "IQ / Analytical",
        "question": "Find next: 3,9,27,81,__",
        "options": [
          "162",
          "243",
          "324",
          "729"
        ],
        "answerIndex": 1,
        "explanation": "Multiply by 3 each step: 81*3=243."
      },
      {
        "subject": "English",
        "question": "Choose correct: He ___ to university daily.",
        "options": [
          "go",
          "goes",
          "going",
          "gone"
        ],
        "answerIndex": 1,
        "explanation": "Third person singular takes 'goes'."
      },
      {
        "subject": "Advanced Mathematics",
        "question": "If matrix determinant is 0, matrix is:",
        "options": [
          "Identity",
          "Singular",
          "Diagonal",
          "Symmetric"
        ],
        "answerIndex": 1,
        "explanation": "A zero-determinant matrix is singular."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "fast-nuces-peshawar-test-2026",
    "kind": "UNIVERSITY_TEST",
    "testCode": null,
    "title": "FAST-NU Peshawar Admission Test 2026",
    "year": 2026,
    "session": "Annual",
    "track": "Computer Science",
    "conductingBody": "FAST National University (Peshawar Campus)",
    "applicableInstitutes": [
      "fast-university-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 120,
    "negativeMarking": "-1 for wrong answer (negative marking applies; verify current policy).",
    "sections": [
      {
        "subject": "Advanced Mathematics",
        "mcqs": 50,
        "marks": 50
      },
      {
        "subject": "Basic Mathematics",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "IQ / Analytical",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 10,
        "marks": 10
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Advanced Mathematics",
        "question": "Value of i^2 is:",
        "options": [
          "1",
          "-1",
          "0",
          "i"
        ],
        "answerIndex": 1,
        "explanation": "By definition i^2 = -1."
      },
      {
        "subject": "Basic Mathematics",
        "question": "Average of 2,4,6,8 is:",
        "options": [
          "4",
          "5",
          "6",
          "7"
        ],
        "answerIndex": 1,
        "explanation": "(2+4+6+8)/4=5."
      },
      {
        "subject": "IQ / Analytical",
        "question": "Which number is odd one out: 2,3,5,9,11",
        "options": [
          "2",
          "3",
          "9",
          "11"
        ],
        "answerIndex": 2,
        "explanation": "9 is not prime."
      },
      {
        "subject": "English",
        "question": "Passive of 'She wrote a letter':",
        "options": [
          "A letter was written by her",
          "A letter is written",
          "A letter wrote her",
          "She was written a letter"
        ],
        "answerIndex": 0,
        "explanation": "Past simple passive: was/were + past participle."
      },
      {
        "subject": "Advanced Mathematics",
        "question": "Limit of (sin x)/x as x->0 is:",
        "options": [
          "0",
          "1",
          "∞",
          "-1"
        ],
        "answerIndex": 1,
        "explanation": "Standard limit equals 1."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "giki-undergraduate-test-2025",
    "kind": "UNIVERSITY_TEST",
    "testCode": null,
    "title": "GIKI Undergraduate Admission Test 2025",
    "year": 2025,
    "session": "Annual",
    "track": "Engineering",
    "conductingBody": "Ghulam Ishaq Khan Institute (GIKI), Topi Swabi",
    "applicableInstitutes": [
      "giki-swabi"
    ],
    "totalMcqs": 80,
    "totalMarks": 80,
    "durationMinutes": 120,
    "negativeMarking": "No negative marking (verify current policy).",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Physics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "English",
        "mcqs": 20,
        "marks": 20
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "Derivative of x^3 is:",
        "options": [
          "x^2",
          "3x^2",
          "3x",
          "x^3"
        ],
        "answerIndex": 1,
        "explanation": "Power rule: d/dx x^3 = 3x^2."
      },
      {
        "subject": "Physics",
        "question": "Unit of power is:",
        "options": [
          "Joule",
          "Watt",
          "Newton",
          "Volt"
        ],
        "answerIndex": 1,
        "explanation": "Power is work per unit time, measured in watts."
      },
      {
        "subject": "English",
        "question": "Antonym of 'scarce' is:",
        "options": [
          "Rare",
          "Plentiful",
          "Empty",
          "Little"
        ],
        "answerIndex": 1,
        "explanation": "Plentiful is opposite of scarce."
      },
      {
        "subject": "Physics",
        "question": "Projectile maximum range at angle:",
        "options": [
          "30°",
          "45°",
          "60°",
          "90°"
        ],
        "answerIndex": 1,
        "explanation": "Range is maximum at 45 degrees (no air resistance)."
      },
      {
        "subject": "Mathematics",
        "question": "If 2x+3=11 then x =",
        "options": [
          "3",
          "4",
          "5",
          "6"
        ],
        "answerIndex": 1,
        "explanation": "2x=8 so x=4."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "giki-undergraduate-test-2026",
    "kind": "UNIVERSITY_TEST",
    "testCode": null,
    "title": "GIKI Undergraduate Admission Test 2026",
    "year": 2026,
    "session": "Annual",
    "track": "Engineering",
    "conductingBody": "Ghulam Ishaq Khan Institute (GIKI), Topi Swabi",
    "applicableInstitutes": [
      "giki-swabi"
    ],
    "totalMcqs": 80,
    "totalMarks": 80,
    "durationMinutes": 120,
    "negativeMarking": "No negative marking (verify current policy).",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Physics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "English",
        "mcqs": 20,
        "marks": 20
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "Integral of 2x dx is:",
        "options": [
          "x^2 + C",
          "2x^2 + C",
          "x + C",
          "2 + C"
        ],
        "answerIndex": 0,
        "explanation": "∫2x dx = x^2 + C."
      },
      {
        "subject": "Physics",
        "question": "Speed of light is approximately:",
        "options": [
          "3x10^8 m/s",
          "3x10^6 m/s",
          "3x10^5 m/s",
          "3x10^10 m/s"
        ],
        "answerIndex": 0,
        "explanation": "Speed of light in vacuum is about 3x10^8 m/s."
      },
      {
        "subject": "English",
        "question": "Choose correct sentence:",
        "options": [
          "He don't know",
          "He doesn't know",
          "He didn't knew",
          "He not know"
        ],
        "answerIndex": 1,
        "explanation": "Present simple negative for he/she/it uses doesn't."
      },
      {
        "subject": "Physics",
        "question": "Ohm's law: V =",
        "options": [
          "IR",
          "I/R",
          "R/I",
          "I+R"
        ],
        "answerIndex": 0,
        "explanation": "Voltage equals current times resistance."
      },
      {
        "subject": "Mathematics",
        "question": "Value of cos(0) is:",
        "options": [
          "0",
          "1",
          "-1",
          "0.5"
        ],
        "answerIndex": 1,
        "explanation": "cos(0)=1."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "paf-iast-entry-test-2025",
    "kind": "UNIVERSITY_TEST",
    "testCode": null,
    "title": "PAF-IAST Entry Test 2025 (Computing & Engineering)",
    "year": 2025,
    "session": "Annual",
    "track": "Engineering",
    "conductingBody": "Pak-Austria Fachhochschule (PAF-IAST), Mang Haripur",
    "applicableInstitutes": [
      "paf-iast-haripur"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 120,
    "negativeMarking": "No negative marking (verify current policy).",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Physics / Computer",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "English",
        "mcqs": 20,
        "marks": 20
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "A prime number has how many factors?",
        "options": [
          "1",
          "2",
          "3",
          "4"
        ],
        "answerIndex": 1,
        "explanation": "A prime has exactly two factors: 1 and itself."
      },
      {
        "subject": "Physics / Computer",
        "question": "CPU stands for:",
        "options": [
          "Central Process Unit",
          "Central Processing Unit",
          "Control Processing Unit",
          "Central Program Unit"
        ],
        "answerIndex": 1,
        "explanation": "CPU is Central Processing Unit."
      },
      {
        "subject": "English",
        "question": "Synonym of 'innovate' is:",
        "options": [
          "Copy",
          "Invent",
          "Destroy",
          "Delay"
        ],
        "answerIndex": 1,
        "explanation": "Innovate means to introduce something new/invent."
      },
      {
        "subject": "Physics / Computer",
        "question": "1 KB equals:",
        "options": [
          "1000 bytes",
          "1024 bytes",
          "512 bytes",
          "2048 bytes"
        ],
        "answerIndex": 1,
        "explanation": "In computing 1 KB = 1024 bytes."
      },
      {
        "subject": "Mathematics",
        "question": "Slope of line y=3x+2 is:",
        "options": [
          "2",
          "3",
          "5",
          "1"
        ],
        "answerIndex": 1,
        "explanation": "In y=mx+c, slope m=3."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "imsciences-admission-test-2025",
    "kind": "UNIVERSITY_TEST",
    "testCode": null,
    "title": "IMSciences Peshawar Admission Test 2025 (BBA/BSCS)",
    "year": 2025,
    "session": "Annual",
    "track": "Business",
    "conductingBody": "Institute of Management Sciences (IMSciences), Peshawar",
    "applicableInstitutes": [
      "imsciences-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 120,
    "negativeMarking": "No negative marking (verify current policy).",
    "sections": [
      {
        "subject": "Quantitative / Mathematics",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Verbal / English",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Analytical / General",
        "mcqs": 20,
        "marks": 20
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Quantitative / Mathematics",
        "question": "If a shirt costs Rs. 2000 after 20% discount, original price was:",
        "options": [
          "Rs. 2200",
          "Rs. 2400",
          "Rs. 2500",
          "Rs. 2600"
        ],
        "answerIndex": 2,
        "explanation": "2000 is 80% of original, so original = 2000/0.8 = 2500."
      },
      {
        "subject": "Verbal / English",
        "question": "Choose the best word: The manager ___ the proposal.",
        "options": [
          "effected",
          "approved",
          "infected",
          "defected"
        ],
        "answerIndex": 1,
        "explanation": "Approved fits the context."
      },
      {
        "subject": "Analytical / General",
        "question": "If some A are B and all B are C, then:",
        "options": [
          "All A are C",
          "Some A are C",
          "No A are C",
          "None"
        ],
        "answerIndex": 1,
        "explanation": "Some A that are B must also be C."
      },
      {
        "subject": "Quantitative / Mathematics",
        "question": "Profit = Selling Price - ___",
        "options": [
          "Loss",
          "Cost Price",
          "Discount",
          "Tax"
        ],
        "answerIndex": 1,
        "explanation": "Profit is SP minus cost price."
      },
      {
        "subject": "Verbal / English",
        "question": "Antonym of ' surplus ' is:",
        "options": [
          "Extra",
          "Deficit",
          "Profit",
          "Gain"
        ],
        "answerIndex": 1,
        "explanation": "Deficit is the opposite of surplus."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "uop-departmental-entry-test-2025",
    "kind": "UNIVERSITY_TEST",
    "testCode": null,
    "title": "University of Peshawar Departmental BS Entry Test 2025",
    "year": 2025,
    "session": "Annual",
    "track": "General",
    "conductingBody": "University of Peshawar (UOP)",
    "applicableInstitutes": [
      "university-of-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 90,
    "negativeMarking": "No negative marking (department-specific; verify notice).",
    "sections": [
      {
        "subject": "Subject Knowledge",
        "mcqs": 50,
        "marks": 50
      },
      {
        "subject": "English",
        "mcqs": 25,
        "marks": 25
      },
      {
        "subject": "Analytical / General",
        "mcqs": 25,
        "marks": 25
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Subject Knowledge",
        "question": "CPU is the ___ of computer.",
        "options": [
          "Heart",
          "Brain",
          "Memory",
          "Eye"
        ],
        "answerIndex": 1,
        "explanation": "CPU is called brain of computer."
      },
      {
        "subject": "English",
        "question": "Synonym of 'brief' is:",
        "options": [
          "Long",
          "Short",
          "Heavy",
          "Slow"
        ],
        "answerIndex": 1,
        "explanation": "Brief means short."
      },
      {
        "subject": "Analytical / General",
        "question": "Next in series 5,10,20,40,__",
        "options": [
          "45",
          "60",
          "80",
          "100"
        ],
        "answerIndex": 2,
        "explanation": "Doubles each time: 80."
      },
      {
        "subject": "Subject Knowledge",
        "question": "HTML is used for:",
        "options": [
          "Database",
          "Web page structure",
          "Operating system",
          "Networking"
        ],
        "answerIndex": 1,
        "explanation": "HTML structures web pages."
      },
      {
        "subject": "English",
        "question": "Choose correct preposition: He is good ___ math.",
        "options": [
          "in",
          "on",
          "at",
          "for"
        ],
        "answerIndex": 2,
        "explanation": "Good at is the correct collocation."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "icp-departmental-entry-test-2025",
    "kind": "UNIVERSITY_TEST",
    "testCode": null,
    "title": "Islamia College Peshawar Departmental BS Entry Test 2025",
    "year": 2025,
    "session": "Annual",
    "track": "General",
    "conductingBody": "Islamia College Peshawar (ICP)",
    "applicableInstitutes": [
      "islamia-college-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 90,
    "negativeMarking": "No negative marking (department-specific; verify notice).",
    "sections": [
      {
        "subject": "Subject Knowledge",
        "mcqs": 50,
        "marks": 50
      },
      {
        "subject": "English",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "General Knowledge / Islamiat",
        "mcqs": 20,
        "marks": 20
      }
    ],
    "sampleMcqs": [
      {
        "subject": "General Knowledge / Islamiat",
        "question": "The capital of Khyber Pakhtunkhwa is:",
        "options": [
          "Mardan",
          "Abbottabad",
          "Peshawar",
          "Swat"
        ],
        "answerIndex": 2,
        "explanation": "Peshawar is the provincial capital of KP."
      },
      {
        "subject": "English",
        "question": "Past tense of 'go' is:",
        "options": [
          "Goed",
          "Went",
          "Gone",
          "Going"
        ],
        "answerIndex": 1,
        "explanation": "Went is the past tense of go."
      },
      {
        "subject": "Subject Knowledge",
        "question": "Water boils at ___ at sea level.",
        "options": [
          "50°C",
          "100°C",
          "150°C",
          "200°C"
        ],
        "answerIndex": 1,
        "explanation": "Water boils at 100°C at standard pressure."
      },
      {
        "subject": "General Knowledge / Islamiat",
        "question": "How many pillars of Islam?",
        "options": [
          "3",
          "4",
          "5",
          "6"
        ],
        "answerIndex": 2,
        "explanation": "There are five pillars of Islam."
      },
      {
        "subject": "English",
        "question": "Choose the correct article: ___ apple a day.",
        "options": [
          "A",
          "An",
          "The",
          "No article"
        ],
        "answerIndex": 1,
        "explanation": "'An' is used before vowel sound."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "aup-aptitude-test-2025",
    "kind": "UNIVERSITY_TEST",
    "testCode": null,
    "title": "Agriculture University Peshawar Aptitude Test 2025",
    "year": 2025,
    "session": "Annual",
    "track": "General",
    "conductingBody": "The University of Agriculture, Peshawar (AUP)",
    "applicableInstitutes": [
      "agriculture-university-peshawar"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 90,
    "negativeMarking": "No negative marking (verify current policy).",
    "sections": [
      {
        "subject": "Biology / Agriculture Science",
        "mcqs": 40,
        "marks": 40
      },
      {
        "subject": "Chemistry",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "English",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "General Knowledge",
        "mcqs": 20,
        "marks": 20
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Biology / Agriculture Science",
        "question": "Photosynthesis occurs in:",
        "options": [
          "Mitochondria",
          "Chloroplast",
          "Nucleus",
          "Ribosome"
        ],
        "answerIndex": 1,
        "explanation": "Chloroplast contains chlorophyll for photosynthesis."
      },
      {
        "subject": "Chemistry",
        "question": "pH less than 7 indicates:",
        "options": [
          "Base",
          "Acid",
          "Neutral",
          "Salt"
        ],
        "answerIndex": 1,
        "explanation": "Acids have pH below 7."
      },
      {
        "subject": "English",
        "question": "Synonym of 'fertile' is:",
        "options": [
          "Barren",
          "Productive",
          "Dry",
          "Empty"
        ],
        "answerIndex": 1,
        "explanation": "Fertile means productive."
      },
      {
        "subject": "General Knowledge",
        "question": "Pakistan's major crop is:",
        "options": [
          "Cotton only",
          "Wheat",
          "Coffee",
          "Tea"
        ],
        "answerIndex": 1,
        "explanation": "Wheat is a major staple crop in Pakistan."
      },
      {
        "subject": "Biology / Agriculture Science",
        "question": "Nitrogen is essential for plant:",
        "options": [
          "Color",
          "Leaf growth",
          "Height only",
          "None"
        ],
        "answerIndex": 1,
        "explanation": "Nitrogen supports vegetative/leaf growth."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "awkum-aptitude-test-2025",
    "kind": "UNIVERSITY_TEST",
    "testCode": null,
    "title": "AWKUM Mardan Aptitude Test 2025",
    "year": 2025,
    "session": "Annual",
    "track": "General",
    "conductingBody": "Abdul Wali Khan University Mardan (AWKUM)",
    "applicableInstitutes": [
      "awkum-mardan"
    ],
    "totalMcqs": 100,
    "totalMarks": 100,
    "durationMinutes": 90,
    "negativeMarking": "No negative marking (verify current policy).",
    "sections": [
      {
        "subject": "Subject Relevant",
        "mcqs": 50,
        "marks": 50
      },
      {
        "subject": "English",
        "mcqs": 25,
        "marks": 25
      },
      {
        "subject": "Analytical Reasoning",
        "mcqs": 25,
        "marks": 25
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Subject Relevant",
        "question": "RAM is ___ memory.",
        "options": [
          "Permanent",
          "Volatile",
          "Optical",
          "Magnetic"
        ],
        "answerIndex": 1,
        "explanation": "RAM loses data when power is off."
      },
      {
        "subject": "English",
        "question": "Choose correct: They ___ playing.",
        "options": [
          "is",
          "are",
          "was",
          "be"
        ],
        "answerIndex": 1,
        "explanation": "Plural subject takes 'are'."
      },
      {
        "subject": "Analytical Reasoning",
        "question": "Find odd one: Dog, Cat, Cow, Car",
        "options": [
          "Dog",
          "Cat",
          "Cow",
          "Car"
        ],
        "answerIndex": 3,
        "explanation": "Car is not an animal."
      },
      {
        "subject": "Subject Relevant",
        "question": "HTTP stands for:",
        "options": [
          "HyperText Transfer Protocol",
          "High Text Transfer Program",
          "Hyper Transfer Text Protocol",
          "None"
        ],
        "answerIndex": 0,
        "explanation": "HTTP is HyperText Transfer Protocol."
      },
      {
        "subject": "English",
        "question": "Antonym of 'ancient' is:",
        "options": [
          "Old",
          "Modern",
          "Historic",
          "Past"
        ],
        "answerIndex": 1,
        "explanation": "Modern is opposite of ancient."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + solved sample MCQs active. Official PDF can be attached by admin."
  },
  {
    "slug": "bise-peshawar-hssc-1-physics-2025",
    "kind": "BISE_BOARD",
    "testCode": null,
    "title": "BISE Peshawar HSSC 1st Year Physics SLO Model Paper 2025",
    "year": 2025,
    "session": "Annual",
    "track": "FSc Pre-Engineering",
    "conductingBody": "BISE Peshawar",
    "applicableInstitutes": [],
    "totalMcqs": 0,
    "totalMarks": 100,
    "durationMinutes": 180,
    "negativeMarking": "None",
    "sections": [
      {
        "subject": "Physics",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Short/Long Questions (theory)",
        "mcqs": 0,
        "marks": 55
      },
      {
        "subject": "Practical / Internal",
        "mcqs": 0,
        "marks": 25
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Physics",
        "question": "SI unit of force is:",
        "options": [
          "Joule",
          "Newton",
          "Watt",
          "Pascal"
        ],
        "answerIndex": 1,
        "explanation": "Force is measured in Newtons."
      },
      {
        "subject": "General Knowledge",
        "question": "The capital of Pakistan is:",
        "options": [
          "Karachi",
          "Lahore",
          "Islamabad",
          "Peshawar"
        ],
        "answerIndex": 2,
        "explanation": "Islamabad is the capital of Pakistan."
      },
      {
        "subject": "Science",
        "question": "H2O is chemical formula of:",
        "options": [
          "Salt",
          "Water",
          "Oxygen",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "H2O is water."
      },
      {
        "subject": "English",
        "question": "Choose correct spelling:",
        "options": [
          "Enviroment",
          "Environment",
          "Environmant",
          "Envirronment"
        ],
        "answerIndex": 1,
        "explanation": "Correct spelling is Environment."
      },
      {
        "subject": "Mathematics",
        "question": "Which is an even number?",
        "options": [
          "7",
          "9",
          "12",
          "15"
        ],
        "answerIndex": 2,
        "explanation": "12 is divisible by 2."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + sample practice items active. Official PDF can be attached by admin."
  },
  {
    "slug": "bise-peshawar-hssc-1-chemistry-2025",
    "kind": "BISE_BOARD",
    "testCode": null,
    "title": "BISE Peshawar HSSC 1st Year Chemistry SLO Model Paper 2025",
    "year": 2025,
    "session": "Annual",
    "track": "FSc Pre-Medical",
    "conductingBody": "BISE Peshawar",
    "applicableInstitutes": [],
    "totalMcqs": 0,
    "totalMarks": 100,
    "durationMinutes": 180,
    "negativeMarking": "None",
    "sections": [
      {
        "subject": "Chemistry",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Short/Long Questions (theory)",
        "mcqs": 0,
        "marks": 55
      },
      {
        "subject": "Practical / Internal",
        "mcqs": 0,
        "marks": 25
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Chemistry",
        "question": "Atomic number represents number of:",
        "options": [
          "Neutrons",
          "Protons",
          "Electrons+Neutrons",
          "Nucleons only"
        ],
        "answerIndex": 1,
        "explanation": "Atomic number equals number of protons."
      },
      {
        "subject": "General Knowledge",
        "question": "The capital of Pakistan is:",
        "options": [
          "Karachi",
          "Lahore",
          "Islamabad",
          "Peshawar"
        ],
        "answerIndex": 2,
        "explanation": "Islamabad is the capital of Pakistan."
      },
      {
        "subject": "Science",
        "question": "H2O is chemical formula of:",
        "options": [
          "Salt",
          "Water",
          "Oxygen",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "H2O is water."
      },
      {
        "subject": "English",
        "question": "Choose correct spelling:",
        "options": [
          "Enviroment",
          "Environment",
          "Environmant",
          "Envirronment"
        ],
        "answerIndex": 1,
        "explanation": "Correct spelling is Environment."
      },
      {
        "subject": "Mathematics",
        "question": "Which is an even number?",
        "options": [
          "7",
          "9",
          "12",
          "15"
        ],
        "answerIndex": 2,
        "explanation": "12 is divisible by 2."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + sample practice items active. Official PDF can be attached by admin."
  },
  {
    "slug": "bise-peshawar-hssc-1-math-2025",
    "kind": "BISE_BOARD",
    "testCode": null,
    "title": "BISE Peshawar HSSC 1st Year Mathematics SLO Model Paper 2025",
    "year": 2025,
    "session": "Annual",
    "track": "FSc Pre-Engineering",
    "conductingBody": "BISE Peshawar",
    "applicableInstitutes": [],
    "totalMcqs": 0,
    "totalMarks": 100,
    "durationMinutes": 180,
    "negativeMarking": "None",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Short/Long Questions (theory)",
        "mcqs": 0,
        "marks": 55
      },
      {
        "subject": "Practical / Internal",
        "mcqs": 0,
        "marks": 25
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "Value of sin(90°) is:",
        "options": [
          "0",
          "1",
          "-1",
          "0.5"
        ],
        "answerIndex": 1,
        "explanation": "sin(90°)=1."
      },
      {
        "subject": "General Knowledge",
        "question": "The capital of Pakistan is:",
        "options": [
          "Karachi",
          "Lahore",
          "Islamabad",
          "Peshawar"
        ],
        "answerIndex": 2,
        "explanation": "Islamabad is the capital of Pakistan."
      },
      {
        "subject": "Science",
        "question": "H2O is chemical formula of:",
        "options": [
          "Salt",
          "Water",
          "Oxygen",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "H2O is water."
      },
      {
        "subject": "English",
        "question": "Choose correct spelling:",
        "options": [
          "Enviroment",
          "Environment",
          "Environmant",
          "Envirronment"
        ],
        "answerIndex": 1,
        "explanation": "Correct spelling is Environment."
      },
      {
        "subject": "Mathematics",
        "question": "Which is an even number?",
        "options": [
          "7",
          "9",
          "12",
          "15"
        ],
        "answerIndex": 2,
        "explanation": "12 is divisible by 2."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + sample practice items active. Official PDF can be attached by admin."
  },
  {
    "slug": "bise-peshawar-hssc-2-biology-2025",
    "kind": "BISE_BOARD",
    "testCode": null,
    "title": "BISE Peshawar HSSC 2nd Year Biology SLO Model Paper 2025",
    "year": 2025,
    "session": "Annual",
    "track": "FSc Pre-Medical",
    "conductingBody": "BISE Peshawar",
    "applicableInstitutes": [],
    "totalMcqs": 0,
    "totalMarks": 100,
    "durationMinutes": 180,
    "negativeMarking": "None",
    "sections": [
      {
        "subject": "Biology",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Short/Long Questions (theory)",
        "mcqs": 0,
        "marks": 55
      },
      {
        "subject": "Practical / Internal",
        "mcqs": 0,
        "marks": 25
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Biology",
        "question": "Powerhouse of cell is:",
        "options": [
          "Nucleus",
          "Mitochondria",
          "Ribosome",
          "Golgi body"
        ],
        "answerIndex": 1,
        "explanation": "Mitochondria produce energy."
      },
      {
        "subject": "General Knowledge",
        "question": "The capital of Pakistan is:",
        "options": [
          "Karachi",
          "Lahore",
          "Islamabad",
          "Peshawar"
        ],
        "answerIndex": 2,
        "explanation": "Islamabad is the capital of Pakistan."
      },
      {
        "subject": "Science",
        "question": "H2O is chemical formula of:",
        "options": [
          "Salt",
          "Water",
          "Oxygen",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "H2O is water."
      },
      {
        "subject": "English",
        "question": "Choose correct spelling:",
        "options": [
          "Enviroment",
          "Environment",
          "Environmant",
          "Envirronment"
        ],
        "answerIndex": 1,
        "explanation": "Correct spelling is Environment."
      },
      {
        "subject": "Mathematics",
        "question": "Which is an even number?",
        "options": [
          "7",
          "9",
          "12",
          "15"
        ],
        "answerIndex": 2,
        "explanation": "12 is divisible by 2."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + sample practice items active. Official PDF can be attached by admin."
  },
  {
    "slug": "bise-mardan-hssc-1-computer-science-2025",
    "kind": "BISE_BOARD",
    "testCode": null,
    "title": "BISE Mardan HSSC 1st Year Computer Science SLO Model Paper 2025",
    "year": 2025,
    "session": "Annual",
    "track": "FCS (Computer Science)",
    "conductingBody": "BISE Mardan",
    "applicableInstitutes": [],
    "totalMcqs": 0,
    "totalMarks": 100,
    "durationMinutes": 180,
    "negativeMarking": "None",
    "sections": [
      {
        "subject": "Computer Science",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Short/Long Questions (theory)",
        "mcqs": 0,
        "marks": 55
      },
      {
        "subject": "Practical / Internal",
        "mcqs": 0,
        "marks": 25
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Computer Science",
        "question": "RAM stands for:",
        "options": [
          "Read Access Memory",
          "Random Access Memory",
          "Run Access Memory",
          "Rapid Access Memory"
        ],
        "answerIndex": 1,
        "explanation": "RAM is Random Access Memory."
      },
      {
        "subject": "General Knowledge",
        "question": "The capital of Pakistan is:",
        "options": [
          "Karachi",
          "Lahore",
          "Islamabad",
          "Peshawar"
        ],
        "answerIndex": 2,
        "explanation": "Islamabad is the capital of Pakistan."
      },
      {
        "subject": "Science",
        "question": "H2O is chemical formula of:",
        "options": [
          "Salt",
          "Water",
          "Oxygen",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "H2O is water."
      },
      {
        "subject": "English",
        "question": "Choose correct spelling:",
        "options": [
          "Enviroment",
          "Environment",
          "Environmant",
          "Envirronment"
        ],
        "answerIndex": 1,
        "explanation": "Correct spelling is Environment."
      },
      {
        "subject": "Mathematics",
        "question": "Which is an even number?",
        "options": [
          "7",
          "9",
          "12",
          "15"
        ],
        "answerIndex": 2,
        "explanation": "12 is divisible by 2."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + sample practice items active. Official PDF can be attached by admin."
  },
  {
    "slug": "bise-swat-hssc-2-english-2025",
    "kind": "BISE_BOARD",
    "testCode": null,
    "title": "BISE Swat HSSC 2nd Year English SLO Model Paper 2025",
    "year": 2025,
    "session": "Annual",
    "track": "General",
    "conductingBody": "BISE Swat",
    "applicableInstitutes": [],
    "totalMcqs": 0,
    "totalMarks": 100,
    "durationMinutes": 180,
    "negativeMarking": "None",
    "sections": [
      {
        "subject": "English",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Short/Long Questions (theory)",
        "mcqs": 0,
        "marks": 55
      },
      {
        "subject": "Practical / Internal",
        "mcqs": 0,
        "marks": 25
      }
    ],
    "sampleMcqs": [
      {
        "subject": "English",
        "question": "Choose the correct synonym of 'brave':",
        "options": [
          "Cowardly",
          "Courageous",
          "Weak",
          "Afraid"
        ],
        "answerIndex": 1,
        "explanation": "Brave means courageous."
      },
      {
        "subject": "General Knowledge",
        "question": "The capital of Pakistan is:",
        "options": [
          "Karachi",
          "Lahore",
          "Islamabad",
          "Peshawar"
        ],
        "answerIndex": 2,
        "explanation": "Islamabad is the capital of Pakistan."
      },
      {
        "subject": "Science",
        "question": "H2O is chemical formula of:",
        "options": [
          "Salt",
          "Water",
          "Oxygen",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "H2O is water."
      },
      {
        "subject": "English",
        "question": "Choose correct spelling:",
        "options": [
          "Enviroment",
          "Environment",
          "Environmant",
          "Envirronment"
        ],
        "answerIndex": 1,
        "explanation": "Correct spelling is Environment."
      },
      {
        "subject": "Mathematics",
        "question": "Which is an even number?",
        "options": [
          "7",
          "9",
          "12",
          "15"
        ],
        "answerIndex": 2,
        "explanation": "12 is divisible by 2."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + sample practice items active. Official PDF can be attached by admin."
  },
  {
    "slug": "bise-abbottabad-hssc-1-physics-2026",
    "kind": "BISE_BOARD",
    "testCode": null,
    "title": "BISE Abbottabad HSSC 1st Year Physics SLO Model Paper 2026",
    "year": 2026,
    "session": "Annual",
    "track": "FSc Pre-Engineering",
    "conductingBody": "BISE Abbottabad",
    "applicableInstitutes": [],
    "totalMcqs": 0,
    "totalMarks": 100,
    "durationMinutes": 180,
    "negativeMarking": "None",
    "sections": [
      {
        "subject": "Physics",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Short/Long Questions (theory)",
        "mcqs": 0,
        "marks": 55
      },
      {
        "subject": "Practical / Internal",
        "mcqs": 0,
        "marks": 25
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Physics",
        "question": "SI unit of force is:",
        "options": [
          "Joule",
          "Newton",
          "Watt",
          "Pascal"
        ],
        "answerIndex": 1,
        "explanation": "Force is measured in Newtons."
      },
      {
        "subject": "General Knowledge",
        "question": "The capital of Pakistan is:",
        "options": [
          "Karachi",
          "Lahore",
          "Islamabad",
          "Peshawar"
        ],
        "answerIndex": 2,
        "explanation": "Islamabad is the capital of Pakistan."
      },
      {
        "subject": "Science",
        "question": "H2O is chemical formula of:",
        "options": [
          "Salt",
          "Water",
          "Oxygen",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "H2O is water."
      },
      {
        "subject": "English",
        "question": "Choose correct spelling:",
        "options": [
          "Enviroment",
          "Environment",
          "Environmant",
          "Envirronment"
        ],
        "answerIndex": 1,
        "explanation": "Correct spelling is Environment."
      },
      {
        "subject": "Mathematics",
        "question": "Which is an even number?",
        "options": [
          "7",
          "9",
          "12",
          "15"
        ],
        "answerIndex": 2,
        "explanation": "12 is divisible by 2."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + sample practice items active. Official PDF can be attached by admin."
  },
  {
    "slug": "islamia-edwardes-scholarship-test-2025",
    "kind": "SCHOLARSHIP_TEST",
    "testCode": null,
    "title": "Islamia College / Edwardes College FSc Scholarship & Interview Syllabus Guide 2025",
    "year": 2025,
    "session": "Annual",
    "track": "FSc Merit/Scholarship",
    "conductingBody": "Islamia College Peshawar / Edwardes College Peshawar",
    "applicableInstitutes": [
      "islamia-college-peshawar",
      "edwardes-college-peshawar",
      "government-college-peshawar"
    ],
    "totalMcqs": 80,
    "totalMarks": 100,
    "durationMinutes": 90,
    "negativeMarking": "None",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "English",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Science / General Knowledge",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Interview / Oral (where applicable)",
        "mcqs": 0,
        "marks": 20
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "5 + 7 x 2 =",
        "options": [
          "24",
          "19",
          "17",
          "14"
        ],
        "answerIndex": 1,
        "explanation": "Order of operations: 7x2=14, then +5=19."
      },
      {
        "subject": "General Knowledge",
        "question": "The capital of Pakistan is:",
        "options": [
          "Karachi",
          "Lahore",
          "Islamabad",
          "Peshawar"
        ],
        "answerIndex": 2,
        "explanation": "Islamabad is the capital of Pakistan."
      },
      {
        "subject": "Science",
        "question": "H2O is chemical formula of:",
        "options": [
          "Salt",
          "Water",
          "Oxygen",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "H2O is water."
      },
      {
        "subject": "English",
        "question": "Choose correct spelling:",
        "options": [
          "Enviroment",
          "Environment",
          "Environmant",
          "Envirronment"
        ],
        "answerIndex": 1,
        "explanation": "Correct spelling is Environment."
      },
      {
        "subject": "Mathematics",
        "question": "Which is an even number?",
        "options": [
          "7",
          "9",
          "12",
          "15"
        ],
        "answerIndex": 2,
        "explanation": "12 is divisible by 2."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + sample practice items active. Official PDF can be attached by admin."
  },
  {
    "slug": "hadaf-matric-talent-scholarship-2025",
    "kind": "SCHOLARSHIP_TEST",
    "testCode": null,
    "title": "Hadaf / PMDC Matric-Based FSc Talent Scholarship Test 2025",
    "year": 2025,
    "session": "Annual",
    "track": "FSc Merit/Scholarship",
    "conductingBody": "Hadaf College Peshawar (Matric-Based Talent Test)",
    "applicableInstitutes": [
      "islamia-college-peshawar",
      "edwardes-college-peshawar",
      "government-college-peshawar"
    ],
    "totalMcqs": 80,
    "totalMarks": 100,
    "durationMinutes": 90,
    "negativeMarking": "None",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "English",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Science / General Knowledge",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Interview / Oral (where applicable)",
        "mcqs": 0,
        "marks": 20
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "5 + 7 x 2 =",
        "options": [
          "24",
          "19",
          "17",
          "14"
        ],
        "answerIndex": 1,
        "explanation": "Order of operations: 7x2=14, then +5=19."
      },
      {
        "subject": "General Knowledge",
        "question": "The capital of Pakistan is:",
        "options": [
          "Karachi",
          "Lahore",
          "Islamabad",
          "Peshawar"
        ],
        "answerIndex": 2,
        "explanation": "Islamabad is the capital of Pakistan."
      },
      {
        "subject": "Science",
        "question": "H2O is chemical formula of:",
        "options": [
          "Salt",
          "Water",
          "Oxygen",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "H2O is water."
      },
      {
        "subject": "English",
        "question": "Choose correct spelling:",
        "options": [
          "Enviroment",
          "Environment",
          "Environmant",
          "Envirronment"
        ],
        "answerIndex": 1,
        "explanation": "Correct spelling is Environment."
      },
      {
        "subject": "Mathematics",
        "question": "Which is an even number?",
        "options": [
          "7",
          "9",
          "12",
          "15"
        ],
        "answerIndex": 2,
        "explanation": "12 is divisible by 2."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + sample practice items active. Official PDF can be attached by admin."
  },
  {
    "slug": "the-peace-matric-scholarship-2025",
    "kind": "SCHOLARSHIP_TEST",
    "testCode": null,
    "title": "The Peace Group Matric-Based FSc Scholarship Test 2025",
    "year": 2025,
    "session": "Annual",
    "track": "FSc Merit/Scholarship",
    "conductingBody": "The Peace School & College Peshawar",
    "applicableInstitutes": [
      "islamia-college-peshawar",
      "edwardes-college-peshawar",
      "government-college-peshawar"
    ],
    "totalMcqs": 80,
    "totalMarks": 100,
    "durationMinutes": 90,
    "negativeMarking": "None",
    "sections": [
      {
        "subject": "Mathematics",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "English",
        "mcqs": 20,
        "marks": 20
      },
      {
        "subject": "Science / General Knowledge",
        "mcqs": 30,
        "marks": 30
      },
      {
        "subject": "Interview / Oral (where applicable)",
        "mcqs": 0,
        "marks": 20
      }
    ],
    "sampleMcqs": [
      {
        "subject": "Mathematics",
        "question": "5 + 7 x 2 =",
        "options": [
          "24",
          "19",
          "17",
          "14"
        ],
        "answerIndex": 1,
        "explanation": "Order of operations: 7x2=14, then +5=19."
      },
      {
        "subject": "General Knowledge",
        "question": "The capital of Pakistan is:",
        "options": [
          "Karachi",
          "Lahore",
          "Islamabad",
          "Peshawar"
        ],
        "answerIndex": 2,
        "explanation": "Islamabad is the capital of Pakistan."
      },
      {
        "subject": "Science",
        "question": "H2O is chemical formula of:",
        "options": [
          "Salt",
          "Water",
          "Oxygen",
          "Hydrogen"
        ],
        "answerIndex": 1,
        "explanation": "H2O is water."
      },
      {
        "subject": "English",
        "question": "Choose correct spelling:",
        "options": [
          "Enviroment",
          "Environment",
          "Environmant",
          "Envirronment"
        ],
        "answerIndex": 1,
        "explanation": "Correct spelling is Environment."
      },
      {
        "subject": "Mathematics",
        "question": "Which is an even number?",
        "options": [
          "7",
          "9",
          "12",
          "15"
        ],
        "answerIndex": 2,
        "explanation": "12 is divisible by 2."
      }
    ],
    "pdfUrl": null,
    "statusNote": "Blueprint + sample practice items active. Official PDF can be attached by admin."
  }
];


const opt = (a: string, b: string, c: string, d: string): [string, string, string, string] => [a, b, c, d];

function makeUniMcqs(track: "CS" | "BBA"): PastPaperSampleMcq[] {
  const common: PastPaperSampleMcq[] = [
    { subject: "English", question: "Choose the correct synonym of 'diligent':", options: opt("Lazy", "Hardworking", "Careless", "Slow"), answerIndex: 1, explanation: "Diligent means hardworking and careful." },
    { subject: "English", question: "Choose the correct sentence:", options: opt("He don't like math.", "He doesn't like math.", "He didn't likes math.", "He not like math."), answerIndex: 1, explanation: "Present simple negative for he/she/it uses doesn't + base verb." },
    { subject: "Analytical Reasoning", question: "Find the next number: 2, 6, 12, 20, __", options: opt("24", "28", "30", "32"), answerIndex: 2, explanation: "Differences are +4, +6, +8, +10 so next is 20+10=30." },
    { subject: "Analytical Reasoning", question: "If all A are B and all B are C, then:", options: opt("All A are C", "No A is C", "Some C are not A", "None"), answerIndex: 0, explanation: "Transitive relation: A ⊆ B and B ⊆ C implies A ⊆ C." },
  ];
  if (track === "CS") {
    return [
      { subject: "Quantitative / Maths", question: "If 3x - 7 = 11, then x = ?", options: opt("4", "5", "6", "7"), answerIndex: 2, explanation: "3x = 18, so x = 6." },
      { subject: "Quantitative / Maths", question: "The value of (25)^0.5 is:", options: opt("2.5", "5", "10", "12.5"), answerIndex: 1, explanation: "Square root of 25 is 5." },
      { subject: "Subject Core (CS/Science)", question: "Which one is an operating system?", options: opt("MS Word", "Windows", "Google Chrome", "Oracle"), answerIndex: 1, explanation: "Windows is an operating system; others are applications/services." },
      { subject: "Subject Core (CS/Science)", question: "1 byte equals:", options: opt("4 bits", "8 bits", "16 bits", "32 bits"), answerIndex: 1, explanation: "One byte is 8 bits." },
      ...common,
    ];
  }
  return [
    { subject: "Quantitative / Maths", question: "20% of 450 is:", options: opt("45", "80", "90", "100"), answerIndex: 2, explanation: "0.20 × 450 = 90." },
    { subject: "Quantitative / Maths", question: "If cost price is Rs. 500 and selling price is Rs. 600, profit % is:", options: opt("10%", "15%", "20%", "25%"), answerIndex: 2, explanation: "Profit = 100, profit% = (100/500)×100 = 20%." },
    { subject: "Subject Core (Business/Social)", question: "GDP stands for:", options: opt("Gross Domestic Product", "General Domestic Price", "Gross Development Plan", "Global Domestic Product"), answerIndex: 0, explanation: "GDP is Gross Domestic Product." },
    { subject: "Subject Core (Business/Social)", question: "The primary function of management is:", options: opt("Painting", "Planning", "Cooking", "Typing"), answerIndex: 1, explanation: "Planning is a primary function of management." },
    ...common,
  ];
}

function makeUniBlueprints(): PastPaperBlueprint[] {
  const dataset = buildSnapshotDataset();
  const unis = dataset.filter((b) => b.institute.type === "UNIVERSITY");
  const existingSlugs = new Set(BASE_PAST_PAPER_BLUEPRINTS.map((p) => p.slug));
  const out: PastPaperBlueprint[] = [];
  for (const b of unis) {
    const inst = b.institute;
    const cats = new Set(b.programs.map((p) => p.category));
    const hasEng = cats.has("Engineering");
    const hasHealth = b.programs.some((p) => /pharm|dpt|nursing|mbbs|bds|allied|medical/i.test(p.name + " " + p.category));
    const hasAgri = b.programs.some((p) => /agri|veterinary|animal|food science/i.test(p.name));

    const trackAName = hasEng ? "Engineering & Computing" : hasHealth ? "Health Sciences & Computing" : hasAgri ? "Computing, Science & Agriculture" : "Computing & Sciences";
    const trackASubject = hasEng ? "Subject Core (Math/Physics/CS)" : hasHealth ? "Subject Core (Biology/Chemistry/CS)" : "Subject Core (CS/Science)";
    const trackBName = hasHealth ? "Allied Health, Pharmacy & Departmental" : hasEng ? "BBA, Social Sciences & Departmental" : "BBA, Social Sciences & Departmental";
    const trackBSubject = hasHealth ? "Subject Core (Biology/Chemistry)" : "Subject Core (Business/Social)";

    const aSlug = `${inst.slug}-aptitude-cs-2025`;
    const bSlug = `${inst.slug}-aptitude-bba-2025`;

    if (!existingSlugs.has(aSlug)) {
      const aMcqs = makeUniMcqs("CS");
      if (hasEng || hasHealth) {
        aMcqs[0] = { subject: trackASubject, question: hasHealth ? "Normal human body temperature is approximately:" : "The SI unit of force is:", options: hasHealth ? opt("35°C","37°C","39°C","41°C") : opt("Watt","Newton","Joule","Pascal"), answerIndex: 1, explanation: hasHealth ? "Average normal body temperature is about 37°C." : "Force is measured in Newtons (N)." };
        aMcqs[1] = { subject: trackASubject, question: hasHealth ? "Which organ pumps blood in the human body?" : "Ohm's law states V =", options: hasHealth ? opt("Liver","Heart","Lungs","Kidney") : opt("IR","I/R","R/I","I+R"), answerIndex: 1, explanation: hasHealth ? "The heart pumps blood through the circulatory system." : "Voltage equals current times resistance (V=IR)." };
      }
      out.push({
        slug: aSlug,
        kind: "UNIVERSITY_TEST",
        testCode: null,
        title: `${inst.shortName} ${trackAName} Screening / Aptitude Paper (2025–2026)`,
        year: 2025,
        session: "Annual",
        track: hasHealth ? "Allied Health" : "Computer Science",
        conductingBody: inst.name,
        applicableInstitutes: [inst.slug],
        totalMcqs: 100,
        totalMarks: 100,
        durationMinutes: 90,
        negativeMarking: "None (no negative marking for public university aptitude screening; verify current notice).",
        sections: [
          { subject: "English", mcqs: 25, marks: 25 },
          { subject: "Quantitative / Maths", mcqs: 25, marks: 25 },
          { subject: "Analytical Reasoning", mcqs: 20, marks: 20 },
          { subject: trackASubject, mcqs: 30, marks: 30 },
        ],
        sampleMcqs: aMcqs,
        pdfUrl: null,
        statusNote: "Blueprint + solved sample MCQs active. Official PDF can be attached by admin.",
      });
    }

    if (!existingSlugs.has(bSlug)) {
      const bMcqs = makeUniMcqs("BBA");
      if (hasHealth) {
        bMcqs[0] = { subject: trackBSubject, question: "The pH of blood is approximately:", options: opt("5.4","6.4","7.4","8.4"), answerIndex: 2, explanation: "Normal blood pH is about 7.35–7.45." };
        bMcqs[1] = { subject: trackBSubject, question: "Paracetamol is commonly used as:", options: opt("Antibiotic","Analgesic/Antipyretic","Antiviral","Sedative only"), answerIndex: 1, explanation: "Paracetamol is used to relieve pain and reduce fever." };
      }
      out.push({
        slug: bSlug,
        kind: "UNIVERSITY_TEST",
        testCode: null,
        title: `${inst.shortName} ${trackBName} Admission Test / Merit Guide (2025–2026)`,
        year: 2025,
        session: "Annual",
        track: hasHealth ? "Allied Health" : "Business",
        conductingBody: inst.name,
        applicableInstitutes: [inst.slug],
        totalMcqs: 100,
        totalMarks: 100,
        durationMinutes: 90,
        negativeMarking: "None (no negative marking for public university aptitude screening; verify current notice).",
        sections: [
          { subject: "English", mcqs: 30, marks: 30 },
          { subject: "Quantitative / Maths", mcqs: 20, marks: 20 },
          { subject: "Analytical / General", mcqs: 20, marks: 20 },
          { subject: trackBSubject, mcqs: 30, marks: 30 },
        ],
        sampleMcqs: bMcqs,
        pdfUrl: null,
        statusNote: "Blueprint + solved sample MCQs active. Official PDF can be attached by admin.",
      });
    }
  }
  return out;
}

const GENERATED_UNIVERSITY_BLUEPRINTS: PastPaperBlueprint[] = makeUniBlueprints();

export const PAST_PAPER_BLUEPRINTS: readonly PastPaperBlueprint[] = [
  ...BASE_PAST_PAPER_BLUEPRINTS,
  ...GENERATED_UNIVERSITY_BLUEPRINTS,
];

export function getPastPaperBlueprintBySlug(slug: string): PastPaperBlueprint | undefined {
  return PAST_PAPER_BLUEPRINTS.find((p) => p.slug === slug);
}

export function getPastPaperBlueprintsByTestCode(testCode: string): readonly PastPaperBlueprint[] {
  const code = testCode.toUpperCase();
  return PAST_PAPER_BLUEPRINTS.filter((p) => p.testCode?.toUpperCase() === code);
}

export function getPastPaperBlueprintsForInstitute(slug: string): readonly PastPaperBlueprint[] {
  return PAST_PAPER_BLUEPRINTS.filter((p) => p.applicableInstitutes.includes(slug));
}
