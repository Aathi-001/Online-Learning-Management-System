import type { Course, LmsData, Progress, QuizQuestion } from "@/types/lms";

/*
 * Sample data written to LocalStorage on the first visit. The people are
 * fictional. Videos and PDFs are public third-party resources.
 */

const PASSING_SCORE = 60;

const HTML_PDF = "https://web.stanford.edu/group/csp/cs21/htmlcheatsheet.pdf";
const CSS_PDF =
  "https://w3.cs.jmu.edu/mayfiecs/cs343/notes/wk06/cheat/css-cheat-sheet.pdf";
const JAVASCRIPT_PDF = "https://eloquentjavascript.net/Eloquent_JavaScript.pdf";
const PYTHON_PDF =
  "https://do1.dr-chuck.com/pythonlearn/EN_us/pythonlearn.pdf";
const GIT_PDF =
  "https://training.github.com/downloads/github-git-cheat-sheet.pdf";

function youtube(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

function mcq(
  id: string,
  question: string,
  options: string[],
  correctOptionIndex: number,
  explanation: string,
): QuizQuestion {
  return { id, question, options, correctOptionIndex, explanation };
}

const courses: Course[] = [
  {
    id: "course-html-css",
    title: "HTML & CSS Foundations",
    description:
      "Structure pages with semantic HTML, then style and lay them out with modern CSS.",
    category: "Web Development",
    level: "Beginner",
    instructor: "Maya Fernandes",
    createdAt: "2026-09-01T09:00:00.000Z",
    updatedAt: "2026-09-01T09:00:00.000Z",
    lessons: [
      {
        id: "html-basics",
        title: "HTML basics",
        description: "Elements, attributes, and the structure of a page.",
        videoUrl: youtube("UB1O30fR-EE"),
        pdfUrl: HTML_PDF,
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "html-basics-q1",
              "Which element holds the visible content of a page?",
              ["<head>", "<body>", "<title>", "<meta>"],
              1,
              "The <body> element contains everything shown in the browser window.",
            ),
            mcq(
              "html-basics-q2",
              "Which attribute sets the destination of a link?",
              ["src", "link", "href", "target"],
              2,
              "An <a> element points to the URL in its href attribute.",
            ),
            mcq(
              "html-basics-q3",
              "What does the alt attribute on an image provide?",
              [
                "A text alternative",
                "A larger version",
                "A border style",
                "A link to the source",
              ],
              0,
              "Screen readers announce alt text, and browsers show it if the image fails to load.",
            ),
          ],
        },
      },
      {
        id: "css-basics",
        title: "Styling with CSS",
        description: "Selectors, colors, and the box model.",
        videoUrl: youtube("yfoY53QXEnI"),
        pdfUrl: CSS_PDF,
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "css-basics-q1",
              "Which selector matches elements with class=\"card\"?",
              ["#card", "card", ".card", "*card"],
              2,
              "A leading dot selects by class. A leading # selects by id.",
            ),
            mcq(
              "css-basics-q2",
              "Which property adds space between an element's content and its border?",
              ["margin", "padding", "gap", "outline"],
              1,
              "Padding is inside the border and margin is outside it.",
            ),
          ],
        },
      },
      {
        id: "css-flexbox",
        title: "Layouts with Flexbox",
        description: "Arrange and align items along a single axis.",
        videoUrl: youtube("3nLglJtUHjA"),
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "css-flexbox-q1",
              "Which declaration makes an element a flex container?",
              [
                "display: flex",
                "position: flex",
                "flex: container",
                "float: flex",
              ],
              0,
              "display: flex turns the element's direct children into flex items.",
            ),
            mcq(
              "css-flexbox-q2",
              "Which property aligns flex items along the main axis?",
              ["align-items", "justify-content", "flex-wrap", "order"],
              1,
              "justify-content works on the main axis and align-items on the cross axis.",
            ),
          ],
        },
      },
      {
        id: "css-grid",
        title: "Layouts with CSS Grid",
        description: "Build two-dimensional layouts with rows and columns.",
        videoUrl: youtube("0xMQfnTU6oo"),
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "css-grid-q1",
              "Which property defines the columns of a grid?",
              [
                "grid-columns",
                "column-count",
                "grid-template-columns",
                "grid-auto-flow",
              ],
              2,
              "grid-template-columns lists the size of each column.",
            ),
            mcq(
              "css-grid-q2",
              "What does 1fr represent?",
              [
                "One pixel",
                "One share of the free space",
                "One percent of the page",
                "One font size",
              ],
              1,
              "The fr unit divides the free space in the grid container.",
            ),
          ],
        },
      },
    ],
  },
  {
    id: "course-javascript",
    title: "JavaScript Essentials",
    description:
      "Learn the core language, then use it to make web pages interactive.",
    category: "Web Development",
    level: "Beginner",
    instructor: "Daniel Osei",
    createdAt: "2026-09-08T09:00:00.000Z",
    updatedAt: "2026-09-08T09:00:00.000Z",
    lessons: [
      {
        id: "js-basics",
        title: "Variables and data types",
        description: "Store values and work with JavaScript's basic types.",
        videoUrl: youtube("W6NZfCO5SIk"),
        pdfUrl: JAVASCRIPT_PDF,
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "js-basics-q1",
              "Which keyword declares a variable that cannot be reassigned?",
              ["var", "let", "const", "static"],
              2,
              "A const variable cannot be reassigned, though an object it holds can still change.",
            ),
            mcq(
              "js-basics-q2",
              "What does typeof \"42\" return?",
              ['"number"', '"string"', '"object"', '"undefined"'],
              1,
              "The quotes make it a string, even though it contains digits.",
            ),
            mcq(
              "js-basics-q3",
              "Which operator compares values without converting their types?",
              ["=", "==", "===", "=>"],
              2,
              "=== is strict equality. == may convert types before comparing.",
            ),
          ],
        },
      },
      {
        id: "js-functions",
        title: "Functions",
        description: "Write reusable code with parameters and return values.",
        videoUrl: youtube("j1laALb8OVM"),
        pdfUrl: JAVASCRIPT_PDF,
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "js-functions-q1",
              "What does a function return if it has no return statement?",
              ["0", "null", "false", "undefined"],
              3,
              "A regular function without a return statement returns undefined.",
            ),
            mcq(
              "js-functions-q2",
              "Which of these is a valid arrow function?",
              [
                "(a, b) => a + b",
                "function => a + b",
                "(a, b) -> a + b",
                "arrow(a, b) { a + b }",
              ],
              0,
              "Parameters come before the => and the returned expression after it.",
            ),
          ],
        },
      },
      {
        id: "js-dom",
        title: "Working with the DOM",
        description: "Select page elements, change them, and respond to events.",
        videoUrl: youtube("0ik6X4DJKCc"),
        pdfUrl: JAVASCRIPT_PDF,
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "js-dom-q1",
              "Which method returns the first element matching a CSS selector?",
              [
                "document.getElement()",
                "document.querySelector()",
                "document.find()",
                "document.selectAll()",
              ],
              1,
              "querySelector returns the first match, or null if there is none.",
            ),
            mcq(
              "js-dom-q2",
              "Which method runs a function when a button is clicked?",
              ["addEventListener", "onEvent", "listenFor", "attachClick"],
              0,
              'Call button.addEventListener("click", handler).',
            ),
          ],
        },
      },
    ],
  },
  {
    id: "course-python",
    title: "Python for Beginners",
    description:
      "Start programming with Python by working with text, collections, and functions.",
    category: "Programming",
    level: "Beginner",
    instructor: "Elena Petrova",
    createdAt: "2026-09-15T09:00:00.000Z",
    updatedAt: "2026-09-15T09:00:00.000Z",
    lessons: [
      {
        id: "python-strings",
        title: "Strings",
        description: "Create, combine, and format text.",
        videoUrl: youtube("k9TUPpGqYTo"),
        pdfUrl: PYTHON_PDF,
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "python-strings-q1",
              'What does len("hello") return?',
              ["4", "5", "6", "An error"],
              1,
              "len counts the characters, and hello has five.",
            ),
            mcq(
              "python-strings-q2",
              'What is "python"[0]?',
              ['"p"', '"y"', '"n"', '"python"'],
              0,
              "Indexes start at 0, so [0] is the first character.",
            ),
          ],
        },
      },
      {
        id: "python-lists",
        title: "Lists, tuples, and sets",
        description: "Choose the right collection for a group of values.",
        videoUrl: youtube("W8KRzm-HUcc"),
        pdfUrl: PYTHON_PDF,
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "python-lists-q1",
              "Which method adds an item to the end of a list?",
              ["add()", "push()", "append()", "insert()"],
              2,
              "append adds one item to the end. insert needs a position.",
            ),
            mcq(
              "python-lists-q2",
              "Which of these cannot be changed after it is created?",
              ["A list", "A tuple", "A set", "A dictionary"],
              1,
              "Tuples are immutable.",
            ),
            mcq(
              "python-lists-q3",
              "Which collection keeps only unique values?",
              ["A list", "A tuple", "A set", "A string"],
              2,
              "A set discards duplicates.",
            ),
          ],
        },
      },
      {
        id: "python-dictionaries",
        title: "Dictionaries",
        description: "Store and look up values by key.",
        videoUrl: youtube("daefaLgNkw0"),
        pdfUrl: PYTHON_PDF,
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "python-dictionaries-q1",
              'What does student.get("age") return if the key is missing?',
              ["None", "0", "A KeyError", "An empty string"],
              0,
              'get returns None by default, while student["age"] raises a KeyError.',
            ),
            mcq(
              "python-dictionaries-q2",
              "Which method returns the key and value pairs?",
              ["keys()", "values()", "pairs()", "items()"],
              3,
              "items() is often used to loop over a dictionary.",
            ),
          ],
        },
      },
      {
        id: "python-functions",
        title: "Functions",
        description: "Organize code with parameters and return values.",
        videoUrl: youtube("9Os0o3wzS_I"),
        pdfUrl: PYTHON_PDF,
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "python-functions-q1",
              "Which keyword starts a function definition?",
              ["func", "def", "function", "lambda:"],
              1,
              "A definition looks like def greet(name):",
            ),
            mcq(
              "python-functions-q2",
              "In def greet(name=\"friend\"), what is \"friend\"?",
              [
                "A return value",
                "A global variable",
                "A default argument value",
                "A comment",
              ],
              2,
              "It is used when the caller does not pass a name.",
            ),
          ],
        },
      },
    ],
  },
  {
    id: "course-git",
    title: "Git & GitHub Workflow",
    description:
      "Track your work with Git and collaborate through branches and pull requests.",
    category: "Developer Tools",
    level: "Intermediate",
    instructor: "Tom Becker",
    createdAt: "2026-09-22T09:00:00.000Z",
    updatedAt: "2026-09-22T09:00:00.000Z",
    lessons: [
      {
        id: "git-basics",
        title: "Git basics",
        description: "Create a repository and record changes as commits.",
        videoUrl: youtube("rIN3Tr1xRIw"),
        pdfUrl: GIT_PDF,
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "git-basics-q1",
              "Which command creates a new repository in the current folder?",
              ["git start", "git init", "git new", "git create"],
              1,
              "git init adds a .git folder that stores the history.",
            ),
            mcq(
              "git-basics-q2",
              "What does git add do?",
              [
                "Stages changes for the next commit",
                "Uploads changes to GitHub",
                "Creates a branch",
                "Undoes the last commit",
              ],
              0,
              "Staged changes are included the next time you run git commit.",
            ),
          ],
        },
      },
      {
        id: "git-branching",
        title: "Branching and merging",
        description: "Work on changes separately, then bring them together.",
        videoUrl: youtube("GZILYABgAoo"),
        pdfUrl: GIT_PDF,
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "git-branching-q1",
              "Which command creates a branch and switches to it?",
              [
                "git branch --list",
                "git merge feature",
                "git switch -c feature",
                "git push feature",
              ],
              2,
              "The -c option creates the branch before switching to it.",
            ),
            mcq(
              "git-branching-q2",
              "When does a merge conflict happen?",
              [
                "When Git cannot combine two changes automatically",
                "When a branch has no commits",
                "When the network is down",
                "When a commit message is empty",
              ],
              0,
              "It often happens when both branches change the same lines.",
            ),
          ],
        },
      },
      {
        id: "git-pull-requests",
        title: "Pull requests",
        description: "Propose changes on GitHub and have them reviewed.",
        videoUrl: youtube("Dt8ghM0SR9U"),
        pdfUrl: GIT_PDF,
        quiz: {
          passingScore: PASSING_SCORE,
          questions: [
            mcq(
              "git-pull-requests-q1",
              "What is the main purpose of a pull request?",
              [
                "To delete a repository",
                "To propose and review changes before merging",
                "To install Git",
                "To back up a computer",
              ],
              1,
              "Reviewers can discuss the changes before they are merged.",
            ),
            mcq(
              "git-pull-requests-q2",
              "Which command uploads local commits to a remote repository?",
              ["git pull", "git fetch", "git push", "git clone"],
              2,
              "Push sends commits, while pull and fetch bring them in.",
            ),
          ],
        },
      },
    ],
  },
];

function completed(
  studentId: string,
  courseId: string,
  lessonId: string,
  bestQuizScore: number,
  quizAttempts: number,
  completedAt: string,
): Progress {
  return {
    id: `${studentId}:${lessonId}`,
    studentId,
    courseId,
    lessonId,
    completed: true,
    completedAt,
    bestQuizScore,
    quizAttempts,
    updatedAt: completedAt,
  };
}

export const seedData: LmsData = {
  users: [
    {
      id: "user-admin",
      name: "Alex Morgan",
      email: "admin@example.com",
      role: "admin",
      createdAt: "2026-09-01T08:00:00.000Z",
    },
    {
      id: "user-student-1",
      name: "Priya Nair",
      email: "priya@example.com",
      role: "student",
      bio: "Designer learning to build what I draw.",
      createdAt: "2026-10-01T08:00:00.000Z",
    },
    {
      id: "user-student-2",
      name: "Jordan Lee",
      email: "jordan@example.com",
      role: "student",
      bio: "Moving into software from finance.",
      createdAt: "2026-10-05T08:00:00.000Z",
    },
    {
      id: "user-student-3",
      name: "Sam Rivera",
      email: "sam@example.com",
      role: "student",
      createdAt: "2026-11-10T08:00:00.000Z",
    },
  ],
  courses,
  // Sam has no enrollments, so the empty states have someone to show.
  enrollments: [
    {
      id: "user-student-1:course-html-css",
      studentId: "user-student-1",
      courseId: "course-html-css",
      enrolledAt: "2026-10-02T10:00:00.000Z",
    },
    {
      id: "user-student-1:course-javascript",
      studentId: "user-student-1",
      courseId: "course-javascript",
      enrolledAt: "2026-10-20T10:00:00.000Z",
    },
    {
      id: "user-student-2:course-python",
      studentId: "user-student-2",
      courseId: "course-python",
      enrolledAt: "2026-10-06T10:00:00.000Z",
    },
  ],
  progress: [
    completed("user-student-1", "course-html-css", "html-basics", 100, 1, "2026-10-03T10:00:00.000Z"),
    completed("user-student-1", "course-html-css", "css-basics", 100, 2, "2026-10-07T10:00:00.000Z"),
    completed("user-student-1", "course-html-css", "css-flexbox", 100, 1, "2026-10-12T10:00:00.000Z"),
    completed("user-student-1", "course-html-css", "css-grid", 100, 1, "2026-10-18T10:00:00.000Z"),
    completed("user-student-1", "course-javascript", "js-basics", 67, 1, "2026-10-24T10:00:00.000Z"),
    completed("user-student-2", "course-python", "python-strings", 100, 1, "2026-10-09T10:00:00.000Z"),
    {
      id: "user-student-2:python-lists",
      studentId: "user-student-2",
      courseId: "course-python",
      lessonId: "python-lists",
      completed: false,
      bestQuizScore: 33,
      quizAttempts: 1,
      updatedAt: "2026-10-15T10:00:00.000Z",
    },
  ],
};
