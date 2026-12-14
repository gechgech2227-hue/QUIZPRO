import type { AppSettings, Difficulty, Question, Quiz } from '../types/quiz';
import { db } from './database';

interface SeedQuiz {
  title: string;
  category: string;
  difficulty: Difficulty;
  timeLimitMinutes: number;
  description: string;
  questions: Array<{
    text: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
  }>;
}

const SEED_QUIZZES: SeedQuiz[] = [
  {
    title: 'Mathematics Quiz',
    category: 'Mathematics',
    difficulty: 'Medium',
    timeLimitMinutes: 15,
    description:
      'Test your arithmetic, order of operations, percentages, and core problem-solving skills.',
    questions: [
      {
        text: 'What is the value of 2 + 2 × 3?',
        options: ['8', '10', '12', '14'],
        correctIndex: 0,
        explanation:
          'According to the order of operations (PEMDAS/BODMAS), multiplication comes before addition: 2 + (2 × 3) = 2 + 6 = 8.',
      },
      {
        text: 'What is 15% of 200?',
        options: ['20', '25', '30', '35'],
        correctIndex: 2,
        explanation: '15% of 200 is (15 / 100) × 200 = 30.',
      },
      {
        text: 'Solve for x: 3x − 7 = 14',
        options: ['5', '6', '7', '8'],
        correctIndex: 2,
        explanation: 'Add 7 to both sides to get 3x = 21, then divide by 3: x = 7.',
      },
      {
        text: 'What is the square root of 144?',
        options: ['11', '12', '13', '14'],
        correctIndex: 1,
        explanation: '12 × 12 = 144, so the principal square root of 144 is 12.',
      },
      {
        text: 'What is the sum of interior angles in any triangle?',
        options: ['90°', '180°', '270°', '360°'],
        correctIndex: 1,
        explanation: 'In Euclidean geometry, the three interior angles of a triangle always sum to 180°.',
      },
      {
        text: 'Which of the following numbers is prime?',
        options: ['21', '27', '29', '33'],
        correctIndex: 2,
        explanation: '29 is only divisible by 1 and itself; 21 = 3×7, 27 = 3×9, and 33 = 3×11.',
      },
      {
        text: 'What is the value of 2⁵ (2 to the power of 5)?',
        options: ['16', '25', '32', '64'],
        correctIndex: 2,
        explanation: '2 × 2 × 2 × 2 × 2 = 32.',
      },
      {
        text: 'If a rectangle has length 9 cm and width 4 cm, what is its perimeter?',
        options: ['13 cm', '26 cm', '36 cm', '18 cm'],
        correctIndex: 1,
        explanation: 'Perimeter = 2 × (length + width) = 2 × (9 + 4) = 26 cm.',
      },
      {
        text: 'Simplify the fraction 24 / 36 to its lowest terms.',
        options: ['3 / 4', '2 / 3', '4 / 5', '5 / 6'],
        correctIndex: 1,
        explanation: 'Dividing both numerator and denominator by their GCD (12) yields 2 / 3.',
      },
      {
        text: 'What is the median of the dataset: [4, 11, 7, 2, 9]?',
        options: ['4', '6.6', '7', '9'],
        correctIndex: 2,
        explanation: 'Sorted in ascending order [2, 4, 7, 9, 11], the middle value is 7.',
      },
    ],
  },
  {
    title: 'Science Quiz',
    category: 'Science',
    difficulty: 'Easy',
    timeLimitMinutes: 10,
    description:
      'Explore biology, earth science, space, and everyday scientific phenomena.',
    questions: [
      {
        text: 'What is the chemical symbol for Water?',
        options: ['H₂O', 'CO₂', 'O₂', 'NaCl'],
        correctIndex: 0,
        explanation: 'A water molecule consists of two hydrogen atoms bonded to one oxygen atom (H₂O).',
      },
      {
        text: 'Which planet is known as the Red Planet?',
        options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
        correctIndex: 1,
        explanation: 'Mars appears reddish due to iron oxide (rust) on its surface.',
      },
      {
        text: 'What gas do plants primarily absorb from the atmosphere for photosynthesis?',
        options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Argon'],
        correctIndex: 2,
        explanation: 'Plants use carbon dioxide (CO₂), water, and sunlight to produce glucose and oxygen.',
      },
      {
        text: 'What is the powerhouse organelle of a eukaryotic cell?',
        options: ['Nucleus', 'Ribosome', 'Mitochondrion', 'Golgi apparatus'],
        correctIndex: 2,
        explanation: 'Mitochondria generate most of the cell’s supply of ATP, used as chemical energy.',
      },
      {
        text: 'At standard atmospheric pressure, at what temperature does pure water boil?',
        options: ['90°C', '100°C', '110°C', '212°C'],
        correctIndex: 1,
        explanation: 'Pure water boils at 100°C (212°F) at sea-level atmospheric pressure.',
      },
      {
        text: 'How many bones are in the adult human body?',
        options: ['186', '206', '226', '256'],
        correctIndex: 1,
        explanation: 'An adult human skeleton has 206 bones.',
      },
      {
        text: 'Which force keeps planets in orbit around the Sun?',
        options: ['Magnetism', 'Friction', 'Gravity', 'Nuclear force'],
        correctIndex: 2,
        explanation: 'Gravitational attraction between the Sun and each planet governs orbital motion.',
      },
      {
        text: 'What is the hardest naturally occurring mineral on the Mohs scale?',
        options: ['Quartz', 'Topaz', 'Corundum', 'Diamond'],
        correctIndex: 3,
        explanation: 'Diamond ranks 10 out of 10 on the Mohs hardness scale.',
      },
      {
        text: 'Which blood cells are responsible for carrying oxygen throughout the body?',
        options: ['White blood cells', 'Red blood cells', 'Platelets', 'Plasma cells'],
        correctIndex: 1,
        explanation: 'Red blood cells contain hemoglobin, which binds and transports oxygen.',
      },
      {
        text: 'What is the closest star to Earth?',
        options: ['Proxima Centauri', 'Sirius', 'The Sun', 'Betelgeuse'],
        correctIndex: 2,
        explanation: 'The Sun is Earth’s closest star at about 150 million kilometers away.',
      },
    ],
  },
  {
    title: 'History Quiz',
    category: 'History',
    difficulty: 'Medium',
    timeLimitMinutes: 10,
    description:
      'Journey through ancient civilizations, major revolutions, and milestones of world history.',
    questions: [
      {
        text: 'In which year did humans first land on the Moon during the Apollo 11 mission?',
        options: ['1965', '1969', '1971', '1973'],
        correctIndex: 1,
        explanation: 'Neil Armstrong and Buzz Aldrin landed on the Moon on July 20, 1969.',
      },
      {
        text: 'Who was the first President of the United States?',
        options: ['Thomas Jefferson', 'John Adams', 'George Washington', 'Benjamin Franklin'],
        correctIndex: 2,
        explanation: 'George Washington served as the first U.S. President from 1789 to 1797.',
      },
      {
        text: 'Which ancient civilization built Machu Picchu?',
        options: ['Maya', 'Aztec', 'Inca', 'Olmec'],
        correctIndex: 2,
        explanation: 'Machu Picchu was built by the Inca Empire in the 15th century in Peru.',
      },
      {
        text: 'The Magna Carta was sealed in 1215 in which country?',
        options: ['France', 'England', 'Spain', 'Italy'],
        correctIndex: 1,
        explanation: 'King John of England sealed the Magna Carta at Runnymede in 1215.',
      },
      {
        text: 'Who invented the movable-type printing press in Europe around 1440?',
        options: ['Johannes Gutenberg', 'Galileo Galilei', 'Leonardo da Vinci', 'Martin Luther'],
        correctIndex: 0,
        explanation: 'Johannes Gutenberg introduced mechanical movable-type printing in Mainz, Germany.',
      },
      {
        text: 'Which empire was ruled by Julius Caesar as dictator before its transition under Augustus?',
        options: ['Greek Empire', 'Roman Republic', 'Byzantine Empire', 'Persian Empire'],
        correctIndex: 1,
        explanation: 'Julius Caesar was dictator of the late Roman Republic before Augustus became the first Emperor.',
      },
      {
        text: 'In what year did the Berlin Wall fall?',
        options: ['1985', '1989', '1991', '1993'],
        correctIndex: 1,
        explanation: 'The Berlin Wall fell on November 9, 1989.',
      },
      {
        text: 'Which ancient wonder was located in Alexandria, Egypt?',
        options: ['Hanging Gardens', 'Colossus of Rhodes', 'Lighthouse of Alexandria', 'Temple of Artemis'],
        correctIndex: 2,
        explanation: 'The Pharos (Lighthouse) of Alexandria guided sailors into the harbor for centuries.',
      },
      {
        text: 'Who wrote the "I Have a Dream" speech delivered in 1963?',
        options: ['Malcolm X', 'Martin Luther King Jr.', 'Frederick Douglass', 'Nelson Mandela'],
        correctIndex: 1,
        explanation: 'Dr. Martin Luther King Jr. delivered the speech during the March on Washington.',
      },
      {
        text: 'The Renaissance began in the 14th century in which Italian city?',
        options: ['Venice', 'Milan', 'Florence', 'Naples'],
        correctIndex: 2,
        explanation: 'Florence is widely recognized as the birthplace of the Italian Renaissance.',
      },
    ],
  },
  {
    title: 'Geography Quiz',
    category: 'Geography',
    difficulty: 'Easy',
    timeLimitMinutes: 10,
    description:
      'Discover world capitals, oceans, mountain ranges, and landmarks across continents.',
    questions: [
      {
        text: 'Which is the largest ocean on Earth?',
        options: ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'],
        correctIndex: 2,
        explanation: 'The Pacific Ocean covers more than 30% of Earth’s surface.',
      },
      {
        text: 'What is the capital city of Japan?',
        options: ['Kyoto', 'Osaka', 'Tokyo', 'Yokohama'],
        correctIndex: 2,
        explanation: 'Tokyo has been Japan’s capital since 1868.',
      },
      {
        text: 'Which river flows through Cairo, Egypt?',
        options: ['Amazon', 'Nile', 'Danube', 'Tigris'],
        correctIndex: 1,
        explanation: 'The Nile River flows northward through Egypt into the Mediterranean Sea.',
      },
      {
        text: 'Mount Everest lies in which mountain range?',
        options: ['Andes', 'Alps', 'Rockies', 'Himalayas'],
        correctIndex: 3,
        explanation: 'Mount Everest is located in the Himalayas on the border of Nepal and China.',
      },
      {
        text: 'Which continent has the largest number of countries?',
        options: ['Asia', 'Europe', 'Africa', 'South America'],
        correctIndex: 2,
        explanation: 'Africa comprises 54 internationally recognized sovereign nations.',
      },
      {
        text: 'What is the smallest independent country in the world by land area?',
        options: ['Monaco', 'San Marino', 'Vatican City', 'Liechtenstein'],
        correctIndex: 2,
        explanation: 'Vatican City covers roughly 0.49 square kilometers.',
      },
      {
        text: 'Which desert is the largest hot desert in the world?',
        options: ['Gobi', 'Kalahari', 'Sahara', 'Mojave'],
        correctIndex: 2,
        explanation: 'The Sahara Desert spans about 9.2 million square kilometers across North Africa.',
      },
      {
        text: 'Canberra is the capital of which country?',
        options: ['New Zealand', 'Australia', 'Canada', 'Austria'],
        correctIndex: 1,
        explanation: 'Canberra was chosen as Australia’s capital in 1908 as a compromise between Sydney and Melbourne.',
      },
      {
        text: 'Which strait separates Spain from Morocco?',
        options: ['Bering Strait', 'Strait of Hormuz', 'Strait of Gibraltar', 'Strait of Malacca'],
        correctIndex: 2,
        explanation: 'The Strait of Gibraltar connects the Atlantic Ocean to the Mediterranean Sea.',
      },
      {
        text: 'Which South American country speaks Portuguese as its official language?',
        options: ['Argentina', 'Colombia', 'Brazil', 'Peru'],
        correctIndex: 2,
        explanation: 'Brazil is the largest Portuguese-speaking nation in the world.',
      },
    ],
  },
  {
    title: 'Computer Science Quiz',
    category: 'Computer Science',
    difficulty: 'Medium',
    timeLimitMinutes: 12,
    description:
      'Challenge your knowledge of algorithms, data structures, web protocols, and binary logic.',
    questions: [
      {
        text: 'What does HTTP stand for?',
        options: [
          'HyperText Transfer Protocol',
          'High Transmission Text Program',
          'Hyperlink Transport Terminal Process',
          'Host Transfer Text Protocol',
        ],
        correctIndex: 0,
        explanation: 'HTTP stands for HyperText Transfer Protocol, the foundation of data communication on the Web.',
      },
      {
        text: 'What is the time complexity of binary search on a sorted array of n elements?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctIndex: 1,
        explanation: 'Binary search halves the search interval at each step, yielding O(log n) time.',
      },
      {
        text: 'Which data structure follows the LIFO (Last In, First Out) principle?',
        options: ['Queue', 'Stack', 'Linked List', 'Hash Table'],
        correctIndex: 1,
        explanation: 'A stack pushes and pops elements from the top, following Last In, First Out.',
      },
      {
        text: 'What is the decimal value of the binary number 1011?',
        options: ['9', '10', '11', '13'],
        correctIndex: 2,
        explanation: '1×8 + 0×4 + 1×2 + 1×1 = 8 + 2 + 1 = 11.',
      },
      {
        text: 'In relational databases, what does SQL stand for?',
        options: [
          'Simple Query Language',
          'Structured Query Language',
          'Sequential Question Logic',
          'System Query Layer',
        ],
        correctIndex: 1,
        explanation: 'SQL stands for Structured Query Language.',
      },
      {
        text: 'Which browser API allows storing structured objects offline on the client?',
        options: ['IndexedDB', 'SessionPing', 'WebSocket', 'Beacon API'],
        correctIndex: 0,
        explanation: 'IndexedDB is a transactional, indexed client-side NoSQL database built into browsers.',
      },
      {
        text: 'How many bits are in one byte?',
        options: ['4', '8', '16', '32'],
        correctIndex: 1,
        explanation: 'One byte consists of 8 bits.',
      },
      {
        text: 'Which HTTP status code indicates "Not Found"?',
        options: ['200', '301', '404', '500'],
        correctIndex: 2,
        explanation: 'HTTP 404 indicates that the server could not find the requested resource.',
      },
    ],
  },
  {
    title: 'General Knowledge Quiz',
    category: 'General Knowledge',
    difficulty: 'Easy',
    timeLimitMinutes: 10,
    description:
      'A fun mix of arts, culture, inventions, languages, and everyday trivia.',
    questions: [
      {
        text: 'Who painted the "Mona Lisa"?',
        options: ['Michelangelo', 'Leonardo da Vinci', 'Raphael', 'Vincent van Gogh'],
        correctIndex: 1,
        explanation: 'Leonardo da Vinci painted the Mona Lisa in the early 16th century.',
      },
      {
        text: 'How many strings does a standard acoustic guitar have?',
        options: ['4', '5', '6', '8'],
        correctIndex: 2,
        explanation: 'A standard guitar has 6 strings tuned E-A-D-G-B-E.',
      },
      {
        text: 'Which Olympic rings colors appear on the Olympic flag (besides blue, yellow, black, green)?',
        options: ['Orange', 'Purple', 'Red', 'White'],
        correctIndex: 2,
        explanation: 'The five interlocking rings are blue, yellow, black, green, and red on a white field.',
      },
      {
        text: 'Which instrument measures atmospheric pressure?',
        options: ['Thermometer', 'Anemometer', 'Barometer', 'Hygrometer'],
        correctIndex: 2,
        explanation: 'A barometer measures atmospheric pressure.',
      },
      {
        text: 'What is the official currency of the United Kingdom?',
        options: ['Euro', 'Pound Sterling', 'Crown', 'Franc'],
        correctIndex: 1,
        explanation: 'The Pound Sterling (GBP) is the currency of the United Kingdom.',
      },
      {
        text: 'How many days are in a leap year?',
        options: ['364', '365', '366', '367'],
        correctIndex: 2,
        explanation: 'A leap year adds February 29, totaling 366 days.',
      },
      {
        text: 'Which author wrote the novel "1984"?',
        options: ['Aldous Huxley', 'George Orwell', 'Ray Bradbury', 'H. G. Wells'],
        correctIndex: 1,
        explanation: 'George Orwell published the dystopian classic "1984" in 1949.',
      },
      {
        text: 'What do bees collect from flowers to make honey?',
        options: ['Pollen', 'Nectar', 'Sap', 'Dew'],
        correctIndex: 1,
        explanation: 'Bees collect sugary nectar from blossoms and transform it into honey.',
      },
    ],
  },
  {
    title: 'Physics & Chemistry',
    category: 'Science',
    difficulty: 'Medium',
    timeLimitMinutes: 12,
    description:
      'Dive into Newton’s laws, atomic structure, electricity, and chemical reactions.',
    questions: [
      {
        text: 'What is the SI unit of electrical resistance?',
        options: ['Volt', 'Ampere', 'Ohm', 'Watt'],
        correctIndex: 2,
        explanation: 'Electrical resistance is measured in Ohms (Ω).',
      },
      {
        text: 'Which subatomic particle carries a negative electric charge?',
        options: ['Proton', 'Neutron', 'Electron', 'Photon'],
        correctIndex: 2,
        explanation: 'Electrons have a charge of -1 elementary charge; protons are +1 and neutrons are neutral.',
      },
      {
        text: 'What is the pH value of pure neutral water at 25°C?',
        options: ['0', '5', '7', '14'],
        correctIndex: 2,
        explanation: 'On the pH scale (0–14), 7 represents neutrality.',
      },
      {
        text: 'According to Newton’s second law, Force equals:',
        options: ['Mass × Velocity', 'Mass × Acceleration', 'Work × Time', 'Energy / Mass'],
        correctIndex: 1,
        explanation: 'Newton’s second law states F = m × a.',
      },
      {
        text: 'Which element has the atomic number 6?',
        options: ['Nitrogen', 'Oxygen', 'Carbon', 'Boron'],
        correctIndex: 2,
        explanation: 'Carbon has 6 protons in its nucleus, giving it atomic number 6.',
      },
      {
        text: 'What is the approximate speed of light in a vacuum?',
        options: ['300,000 km/s', '150,000 km/s', '30,000 km/s', '1,000,000 km/s'],
        correctIndex: 0,
        explanation: 'Light travels at approximately 299,792 km/s (often rounded to 300,000 km/s) in a vacuum.',
      },
    ],
  },
  {
    title: 'Algebra & Geometry',
    category: 'Mathematics',
    difficulty: 'Hard',
    timeLimitMinutes: 12,
    description:
      'Sharpen your skills with quadratic equations, Pythagorean theorem, and coordinate geometry.',
    questions: [
      {
        text: 'In a right triangle with legs 6 and 8, what is the length of the hypotenuse?',
        options: ['9', '10', '12', '14'],
        correctIndex: 1,
        explanation: 'By the Pythagorean theorem: √(6² + 8²) = √(36 + 64) = √100 = 10.',
      },
      {
        text: 'What are the roots of x² − 5x + 6 = 0?',
        options: ['1 and 6', '2 and 3', '-2 and -3', '1 and -6'],
        correctIndex: 1,
        explanation: 'Factoring gives (x − 2)(x − 3) = 0, so x = 2 or x = 3.',
      },
      {
        text: 'What is the slope of the line passing through (1, 2) and (3, 8)?',
        options: ['2', '3', '4', '6'],
        correctIndex: 1,
        explanation: 'Slope m = (8 − 2) / (3 − 1) = 6 / 2 = 3.',
      },
      {
        text: 'What is the area of a circle with radius 5 (in terms of π)?',
        options: ['10π', '20π', '25π', '50π'],
        correctIndex: 2,
        explanation: 'Area = πr² = π × 5² = 25π.',
      },
      {
        text: 'If log₁₀(x) = 3, what is x?',
        options: ['30', '100', '1000', '3000'],
        correctIndex: 2,
        explanation: '10³ = 1000.',
      },
      {
        text: 'How many diagonals does a regular pentagon have?',
        options: ['3', '5', '7', '10'],
        correctIndex: 1,
        explanation: 'Number of diagonals = n(n − 3)/2 = 5(2)/2 = 5.',
      },
    ],
  },
];

let seedingPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedingPromise) return seedingPromise;
  seedingPromise = runSeed().finally(() => {
    seedingPromise = null;
  });
  return seedingPromise;
}

async function runSeed(): Promise<void> {
  const existingSettings = await db.settings.get(1);
  if (!existingSettings) {
    const defaultSettings: AppSettings = {
      id: 1,
      userName: 'Demu',
      theme: 'light',
      showTimer: true,
      confirmSubmit: true,
      confettiEnabled: true,
    };
    await db.settings.put(defaultSettings);
  }

  const quizCount = await db.quizzes.count();
  if (quizCount > 0) return;

  await populateSampleData();
}

export async function resetSampleData(): Promise<void> {
  await db.transaction(
    'rw',
    [db.quizzes, db.questions, db.attempts, db.bookmarks],
    async () => {
      await db.quizzes.clear();
      await db.questions.clear();
      await db.attempts.clear();
      await db.bookmarks.clear();
    }
  );
  await populateSampleData();
}

async function populateSampleData(): Promise<void> {
  const now = Date.now();

  await db.transaction(
    'rw',
    [db.quizzes, db.questions, db.attempts, db.bookmarks],
    async () => {
      const insertedQuizIds: Record<string, number> = {};
      const questionIdsByQuiz: Record<string, number[]> = {};
      const correctIdxByQuestion: Record<number, number> = {};

      for (let i = 0; i < SEED_QUIZZES.length; i++) {
        const sq = SEED_QUIZZES[i];
        const quizRecord: Quiz = {
          title: sq.title,
          category: sq.category,
          difficulty: sq.difficulty,
          timeLimitMinutes: sq.timeLimitMinutes,
          description: sq.description,
          createdAt: now - (SEED_QUIZZES.length - i) * 86400_000,
          updatedAt: now - (SEED_QUIZZES.length - i) * 86400_000,
        };
        const quizId = await db.quizzes.add(quizRecord);
        insertedQuizIds[sq.title] = quizId;
        questionIdsByQuiz[sq.title] = [];

        for (let qIdx = 0; qIdx < sq.questions.length; qIdx++) {
          const q = sq.questions[qIdx];
          const questionRecord: Question = {
            quizId,
            text: q.text,
            options: q.options,
            correctIndex: q.correctIndex,
            explanation: q.explanation,
            order: qIdx + 1,
          };
          const qId = await db.questions.add(questionRecord);
          questionIdsByQuiz[sq.title].push(qId);
          correctIdxByQuestion[qId] = q.correctIndex;
        }
      }

      const buildAnswers = (title: string, correctCount: number): Record<number, number> => {
        const qIds = questionIdsByQuiz[title] ?? [];
        const map: Record<number, number> = {};
        qIds.forEach((qId, idx) => {
          const correct = correctIdxByQuestion[qId];
          map[qId] = idx < correctCount ? correct : (correct + 1) % 4;
        });
        return map;
      };

      // Seed attempts so Dashboard matches reference metrics:
      // 8 Total Quizzes, 5 Completed (distinct), 78% Avg Score, 100% Highest Score
      // Recent Activity top 4: Mathematics 95% (2m), Science 80% (1d), History 70% (2d), Geography 90% (3d)
      const day = 86400_000;
      const min = 60_000;

      await db.attempts.bulkAdd([
        {
          quizId: insertedQuizIds['Mathematics Quiz'],
          quizTitle: 'Mathematics Quiz',
          category: 'Mathematics',
          score: 9,
          totalQuestions: 10,
          percentage: 95,
          timeSpentSeconds: 252,
          answers: buildAnswers('Mathematics Quiz', 9),
          completedAt: now - 2 * min,
        },
        {
          quizId: insertedQuizIds['Science Quiz'],
          quizTitle: 'Science Quiz',
          category: 'Science',
          score: 8,
          totalQuestions: 10,
          percentage: 80,
          timeSpentSeconds: 215,
          answers: buildAnswers('Science Quiz', 8),
          completedAt: now - 1 * day,
        },
        {
          quizId: insertedQuizIds['History Quiz'],
          quizTitle: 'History Quiz',
          category: 'History',
          score: 7,
          totalQuestions: 10,
          percentage: 70,
          timeSpentSeconds: 290,
          answers: buildAnswers('History Quiz', 7),
          completedAt: now - 2 * day,
        },
        {
          quizId: insertedQuizIds['Geography Quiz'],
          quizTitle: 'Geography Quiz',
          category: 'Geography',
          score: 9,
          totalQuestions: 10,
          percentage: 90,
          timeSpentSeconds: 188,
          answers: buildAnswers('Geography Quiz', 9),
          completedAt: now - 3 * day,
        },
        {
          quizId: insertedQuizIds['Algebra & Geometry'],
          quizTitle: 'Algebra & Geometry',
          category: 'Mathematics',
          score: 6,
          totalQuestions: 6,
          percentage: 100,
          timeSpentSeconds: 310,
          answers: buildAnswers('Algebra & Geometry', 6),
          completedAt: now - 4 * day,
        },
        {
          quizId: insertedQuizIds['History Quiz'],
          quizTitle: 'History Quiz',
          category: 'History',
          score: 3,
          totalQuestions: 10,
          percentage: 33,
          timeSpentSeconds: 340,
          answers: buildAnswers('History Quiz', 3),
          completedAt: now - 5 * day,
        },
      ]);

      // Seed 2 starter bookmarks for quick inspection
      await db.bookmarks.bulkAdd([
        {
          questionId: questionIdsByQuiz['Mathematics Quiz'][0],
          quizId: insertedQuizIds['Mathematics Quiz'],
          quizTitle: 'Mathematics Quiz',
          category: 'Mathematics',
          createdAt: now - 3600_000,
        },
        {
          questionId: questionIdsByQuiz['Computer Science Quiz'][0],
          quizId: insertedQuizIds['Computer Science Quiz'],
          quizTitle: 'Computer Science Quiz',
          category: 'Computer Science',
          createdAt: now - 7200_000,
        },
      ]);
    }
  );
}
