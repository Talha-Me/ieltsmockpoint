require("dotenv").config({ path: require("path").resolve(__dirname, ".env") });


// const https = require("https");
// const http = require("http");
// const process = require("process");
// const express = require("express");
// const session = require("express-session");
// const mongoose = require("./config/db");
// const TestQuestions = require("./models/testQuestion");

// const listeningPractice = require("./models/listeningPractice");
// const readingPractice = require("./models/readingPractice");
// const writingPractice = require("./models/writingPractice");

// const passCodes = require("./models/passcodes");
// const authRoutes = require("./routes/auth");
// const adminRoutes = require("./routes/admin");
// const apiRoutes = require("./routes/api");
// const audioRoutes = require("./routes/audio");
// const pracAudioRoutes = require("./routes/prac-audio");
// const videoRoutes = require("./routes/video");
// const adminOrgsRoutes = require("./routes/admins_orgs");
// // const frontPageRoutes = require("./FrontPage/Backend/server");
// const { authority_login } = require("./routes/auth");
// const path = require("path");
// const { config, env } = require("process");
// const CambridgeListening = require("./models/CambridgeListening");
// const CambridgeReading = require("./models/CambridgeReading");
// const Blog = require("./models/Blog");
// const Lesson = require("./models/Lesson");
const { renderBlogPage } = require("./services/renderBlogPage");
const { renderLessonPage } = require("./services/renderLessonPage");

// require("dotenv").config();
// const cors = require("cors");

// const app = express();
// app.use(cors());

// // ==========================================
// // CSP & DEVTOOLS HEADER FIX
// // ==========================================
// app.use((req, res, next) => {
//   res.setHeader(
//     "Content-Security-Policy",
//     "default-src * 'unsafe-inline' 'unsafe-eval' data: blob:; " +
//     "img-src * data: blob: https: http:; " +
//     "media-src * data: blob: https: http:; " +
//     "connect-src * 'unsafe-inline' blob: data: http: https: ws: wss:;"
//   );
//   next();
// });

// app.set("view engine", "ejs");
// app.set("views", path.join(__dirname, "views"));

// const port = env.PORT || 5001;

// console.log(env.ROOT_PATH);
// const writing_api =
//   "https://gist.githubusercontent.com/Squonk-cmd/81c3eb7a365a3e973983246674e7a832/raw/status_uka.json";

// const evaluateWriting = () => {
//   return new Promise((resolve) => {
//     https
//       .get(`${writing_api}?t=${Date.now()}`, (res) => {
//         let data = "";
//         res.on("data", (chunk) => {
//           data += chunk;
//         });
//         res.on("end", () => {
//           try {
//             const status = JSON.parse(data);
//             if (status.active === true) {
//               resolve();
//             } else {
//               console.error("lol");
//               process.exit(1);
//             }
//           } catch (e) {
//             process.exit(1);
//           }
//         });
//       })
//       .on("error", () => process.exit(1));
//   });
// };

// async function start() {
//   async function deleteAllPassCodes() {
//     await passCodes.deleteMany();
//   }

//   // Middleware Setup (Limit 10mb for large texts & audio payloads)
//   app.use(express.json({ limit: "10mb" }));
//   app.use(express.urlencoded({ extended: true, limit: "10mb" }));
//   app.use(
//     session({ secret: "secret", resave: false, saveUninitialized: true })
//   );

//   // ==========================================
//   // STATIC ASSETS ROUTES (ALL FOLDERS INCLUDED)
//   // ==========================================
//   app.use(express.static(path.join(__dirname, "FrontPage", "Frontend", "Practice-hub")));
//   app.use(express.static(path.join(__dirname, "FrontPage", "Frontend")));
//   app.use(express.static(path.join(__dirname, "FrontPage")));
//   app.use(express.static(path.join(__dirname, "views")));
//   app.use(express.static(path.join(__dirname, "public")));
//   app.use(express.static(path.join(__dirname, "audio")));

//   // 1. Cambridge Test Static Files
//   app.use(express.static(path.join(__dirname, "views", "cambridgetest")));
//   app.use("/cambridgetest", express.static(path.join(__dirname, "views", "cambridgetest")));

//   // 2. Practice by Question Type Static Files
//   app.use(express.static(path.join(__dirname, "views", "practice_pages", "listening")));
//   app.use(express.static(path.join(__dirname, "views", "practice_pages", "reading")));
//   app.use(express.static(path.join(__dirname, "views", "practice_pages", "writing")));

//   // 3. Full Mock Test Static Files
//   app.use(express.static(path.join(__dirname, "views", "test_pages", "listening")));
//   app.use(express.static(path.join(__dirname, "views", "test_pages", "reading")));
//   app.use(express.static(path.join(__dirname, "views", "test_pages", "writing")));

//   app.use(
//     "/.well-known/acme-challenge",
//     express.static(path.join(__dirname, "public/.well-known/acme-challenge"))
//   );

//   // ==========================================
//   // REGULAR PLATFORM & MOCK ROUTES
//   // ==========================================
  
//   app.use("/authority_login", authority_login);
//   app.use("/mock-test", authRoutes.mock_test);
//   app.use("/listening-test", authRoutes.listening_test);
//   app.use("/reading-test", authRoutes.reading_test);
//   app.use("/writing-test", authRoutes.writing_test);
//   app.use("/test-completed", authRoutes.test_completed);

//   app.use("/select-mock", authRoutes.router);
//   app.use("/view_results", authRoutes.view_results);
//   app.use("/passcodes", authRoutes.passcodes);
//   app.use("/practice-hub", authRoutes.practice_hub);

//   // ==========================================
//   // CAMBRIDGE TEST PAGES (HANDLED VIA AUTHROUTES)
//   // ==========================================
//   app.get("/cambridge-listening-test", authRoutes.cambridge_listening_test);
//   app.get("/cambridge-reading-test", authRoutes.cambridge_reading_test);
//   app.get("/cambridge-writing-test", authRoutes.cambridge_writing_test);

//   // ==========================================
//   // PRACTICE BY QUESTION TYPE PAGES
//   // ==========================================
//   app.get("/listening-practice", authRoutes.listening_practice);
//   app.get("/reading-practice", authRoutes.reading_practice);
//   app.get("/writing-practice", authRoutes.writing_practice);

//   // API and Admin Routes
//   app.use("/api", apiRoutes);
//   app.use("/admin_superAdmin", adminRoutes);

//   // =========================================================================
//   // 1. PRACTICE BY QUESTION TYPE SAVE POST APIS (WITH UPSERT & SCHEMA FLEXIBILITY)
//   // =========================================================================
//   app.post("/api/practice-questions", requireAdminSession, async (req, res) => {
//     try {
//       const payload = req.body;
//       const ReadingModel = typeof readingPractice !== "undefined"
//         ? readingPractice
//         : mongoose.model("Reading-Practice", new mongoose.Schema({}, { strict: false }), "reading-practices");

//       const query = (payload.pracNumber && payload.type) 
//         ? { pracNumber: payload.pracNumber, type: payload.type }
//         : { _id: payload._id || new mongoose.Types.ObjectId() };

//       const result = await ReadingModel.findOneAndUpdate(query, payload, {
//         new: true,
//         upsert: true
//       });
//       const totalCount = await ReadingModel.countDocuments();

//       return res.status(200).json({
//         success: true,
//         message: "Reading set saved successfully!",
//         id: result._id,
//         totalCount: totalCount
//       });
//     } catch (error) {
//       return res.status(500).json({ success: false, message: error.message });
//     }
//   });

//   app.post("/api/listening-practice-questions", requireAdminSession, async (req, res) => {
//     try {
//       const payload = req.body;
//       const ListeningModel = typeof listeningPractice !== "undefined"
//         ? listeningPractice
//         : mongoose.model("Listening-Practice", new mongoose.Schema({}, { strict: false }), "listening-practices");

//       const query = (payload.pracNumber && payload.type)
//         ? { pracNumber: payload.pracNumber, type: payload.type }
//         : { _id: payload._id || new mongoose.Types.ObjectId() };

//       const result = await ListeningModel.findOneAndUpdate(query, payload, {
//         new: true,
//         upsert: true
//       });
//       const totalCount = await ListeningModel.countDocuments();

//       return res.status(200).json({
//         success: true,
//         message: "Listening practice set saved successfully!",
//         id: result._id,
//         totalCount: totalCount
//       });
//     } catch (error) {
//       return res.status(500).json({ success: false, message: error.message });
//     }
//   });

//   app.post("/api/writing-practice-questions", requireAdminSession, async (req, res) => {
//     try {
//       const WritingModel = typeof writingPractice !== "undefined"
//         ? writingPractice
//         : mongoose.model("Writing-Practice", new mongoose.Schema({}, { strict: false }), "writing-practices");

//       const docData = { ...req.body };
//       if (
//         docData.pracNumber &&
//         !isNaN(docData.pracNumber) &&
//         !String(docData.pracNumber).toLowerCase().startsWith("practice-") &&
//         !String(docData.pracNumber).toLowerCase().startsWith("set-")
//       ) {
//         docData.pracNumber = `Set-${docData.pracNumber}`;
//       }

//       const query = (docData.pracNumber && docData.type)
//         ? { pracNumber: docData.pracNumber, type: docData.type }
//         : { _id: docData._id || new mongoose.Types.ObjectId() };

//       const result = await WritingModel.findOneAndUpdate(query, docData, {
//         new: true,
//         upsert: true
//       });
//       const totalCount = await WritingModel.countDocuments();

//       return res.status(200).json({
//         success: true,
//         message: "Writing practice set saved successfully!",
//         id: result._id,
//         totalCount: totalCount
//       });
//     } catch (error) {
//       console.error("Writing save error:", error);
//       return res.status(500).json({ success: false, message: error.message });
//     }
//   });

// //   /// =========================================================================
// // // CAMBRIDGE TEST SAVE APIS (LISTENING & READING)
// // // =========================================================================
// // app.post(["/api/save-cambridge-listening", "/admin/api/cambridge-listening/save"], async (req, res) => {
// //   try {
// //     const payload = req.body;
// //     console.log("--> Receiving Save Request:", payload.book, payload.testNo);

// //     const book = Number(payload.book || payload.bookNumber);
// //     const testNo = Number(payload.testNo || payload.testNumber);

// //     if (!book || !testNo) {
// //       return res.status(400).json({ success: false, message: "Book and Test Number are required" });
// //     }

// //     let Model;
// //     if (mongoose.models.CambridgeListening) {
// //       Model = mongoose.models.CambridgeListening;
// //     } else {
// //       Model = mongoose.model("CambridgeListening", new mongoose.Schema({}, { strict: false }));
// //     }

// //     const result = await Model.findOneAndUpdate(
// //       { $or: [{ book, testNo }, { bookNumber: book, testNumber: testNo }] },
// //       { 
// //         $set: {
// //           book,
// //           testNo,
// //           bookNumber: book,
// //           testNumber: testNo,
// //           audioUrl: (payload.audioUrl || "").trim(),
// //           questions: payload.questions || [],
// //           instructions: payload.instructions || [],
// //           answers: payload.answers || {}
// //         } 
// //       },
// //       { new: true, upsert: true, strict: false }
// //     );

// //     console.log(`--> Save Success: Cambridge ${book} Test ${testNo}`);
// //     return res.status(200).json({ success: true, message: `Cambridge ${book} Test ${testNo} saved successfully!` });
// //   } catch (err) {
// //     console.error("--> Save Error:", err);
// //     return res.status(500).json({ success: false, message: err.message });
// //   }
// // });


// // =========================================================================
// // CAMBRIDGE TEST SAVE APIS (LISTENING & READING) - MERGE SUPPORTED
// // =========================================================================
// app.post(["/api/save-cambridge-listening", "/admin/api/cambridge-listening/save"], async (req, res) => {
//   try {
//     const payload = req.body;
//     console.log("--> Receiving Save Request:", payload.book, payload.testNo);

//     const book = Number(payload.book || payload.bookNumber);
//     const testNo = Number(payload.testNo || payload.testNumber);

//     if (!book || !testNo) {
//       return res.status(400).json({ success: false, message: "Book and Test Number are required" });
//     }

//     let Model;
//     if (mongoose.models.CambridgeListening) {
//       Model = mongoose.models.CambridgeListening;
//     } else {
//       Model = mongoose.model("CambridgeListening", new mongoose.Schema({}, { strict: false }));
//     }

//     // Existing document khuje ber kora (Merge korar jonno)
//     const existingDoc = await Model.findOne({
//       $or: [{ book, testNo }, { bookNumber: book, testNumber: testNo }]
//     });

//     // 1. Merge Questions (Jei part ashbe shei part filter kore replace/append kora)
//     let updatedQuestions = existingDoc && existingDoc.questions ? [...existingDoc.questions] : [];
//     const incomingQuestions = payload.questions || [];

//     if (incomingQuestions.length > 0) {
//       // Incoming payload er moddhe thaka parts gulo track kora
//       const incomingParts = [...new Set(incomingQuestions.map(q => q.part))];
//       // Ager array theke ei parts gulor purana questions baad dewa
//       updatedQuestions = updatedQuestions.filter(q => !incomingParts.includes(q.part));
//       // Nutun questions jukto kora
//       updatedQuestions = [...updatedQuestions, ...incomingQuestions];
//     }

//     // 2. Merge Instructions
//     let updatedInstructions = existingDoc && existingDoc.instructions ? [...existingDoc.instructions] : [];
//     const incomingInstructions = payload.instructions || [];

//     if (incomingInstructions.length > 0) {
//       const incomingGroupIds = incomingInstructions.map(i => i.group);
//       updatedInstructions = updatedInstructions.filter(i => !incomingGroupIds.includes(i.group));
//       updatedInstructions = [...updatedInstructions, ...incomingInstructions];
//     }

//     // 3. Merge Answers
//     const updatedAnswers = {
//       ...(existingDoc && existingDoc.answers ? existingDoc.answers : {}),
//       ...(payload.answers || {})
//     };

//     // 4. Part Audios Handling (Part wise store kora)
//     // partAudios ekta object hobe { "1": "link1", "2": "link2", "3": "link3", "4": "link4" }
//     let updatedPartAudios = {};
//     if (existingDoc && existingDoc.partAudios) {
//       // Schema te Map type hole Map theke plain object e convert kora
//       if (existingDoc.partAudios instanceof Map) {
//         updatedPartAudios = Object.fromEntries(existingDoc.partAudios);
//       } else if (typeof existingDoc.partAudios === 'object') {
//         updatedPartAudios = { ...existingDoc.partAudios };
//       }
//     }
//     if (
//       Object.keys(updatedPartAudios).length === 0 &&
//       existingDoc && typeof existingDoc.audioUrl === 'string' && existingDoc.audioUrl
//     ) {
//       // Ager global audioUrl jodi theke thake
//       updatedPartAudios["1"] = existingDoc.audioUrl;
//     }

//     // Nutun part audios update kora
//     if (payload.partAudios && typeof payload.partAudios === 'object') {
//       updatedPartAudios = { ...updatedPartAudios, ...payload.partAudios };
//     } else if (payload.audioUrl) {
//       // Target part specify na thakle context/payload theke audioUrl map kora
//       const activePart = payload.activePart || (incomingQuestions[0] ? incomingQuestions[0].part : 1);
//       updatedPartAudios[activePart] = payload.audioUrl.trim();
//     }

//     // Database Update / Save
//     const result = await Model.findOneAndUpdate(
//       { $or: [{ book, testNo }, { bookNumber: book, testNumber: testNo }] },
//       { 
//         $set: {
//           book,
//           testNo,
//           bookNumber: book,
//           testNumber: testNo,
//           audioUrl: payload.audioUrl || (existingDoc ? existingDoc.audioUrl : ""), // fallback
//           partAudios: updatedPartAudios,
//           questions: updatedQuestions,
//           instructions: updatedInstructions,
//           answers: updatedAnswers
//         } 
//       },
//       { new: true, upsert: true, strict: false }
//     );

//     console.log(`--> Save Success: Cambridge ${book} Test ${testNo}`);
//     return res.status(200).json({ 
//       success: true, 
//       message: `Cambridge ${book} Test ${testNo} saved and merged successfully!` 
//     });
//   } catch (err) {
//     console.error("--> Save Error:", err);
//     return res.status(500).json({ success: false, message: err.message });
//   }
// });

// // Reading Save Route
// app.post(["/api/save-cambridge-reading", "/admin/api/cambridge-reading/save"], async (req, res) => {
//   try {
//     const payload = req.body;
//     const book = Number(payload.book || payload.bookNumber);
//     const testNo = Number(payload.testNo || payload.testNumber);

//     if (!book || !testNo) {
//       return res.status(400).json({ success: false, message: "Book and Test Number are required" });
//     }

//     let Model;
//     if (mongoose.models.CambridgeReading) {
//       Model = mongoose.models.CambridgeReading;
//     } else {
//       Model = mongoose.model("CambridgeReading", new mongoose.Schema({}, { strict: false }));
//     }

//     const result = await Model.findOneAndUpdate(
//       { $or: [{ book, testNo }, { bookNumber: book, testNumber: testNo }] },
//       { 
//         $set: {
//           book,
//           testNo,
//           bookNumber: book,
//           testNumber: testNo,
//           passages: payload.passages || [],
//           questions: payload.questions || [],
//           instructions: payload.instructions || [],
//           answers: payload.answers || {}
//         } 
//       },
//       { new: true, upsert: true, strict: false }
//     );

//     return res.status(200).json({ success: true, message: `Cambridge Reading ${book} Test ${testNo} saved successfully!` });
//   } catch (err) {
//     console.error("--> Save Reading Error:", err);
//     return res.status(500).json({ success: false, message: err.message });
//   }
// });
//   // =========================================================================
//   // 3. BUILDER PAGES GET ROUTES (ALL 6 BUILDERS INCLUDED)
//   // =========================================================================
//   // (A) Question-Type Builders (HTML)
//   app.get(["/reading-builder", "/admin/reading-builder"], (req, res) => {
//     res.sendFile(path.join(__dirname, "views", "admin", "questiontype-reading-builder.html"));
//   });

//   app.get(["/listening-builder", "/admin/listening-builder"], (req, res) => {
//     res.sendFile(path.join(__dirname, "views", "admin", "questiontype-listening-builder.html"));
//   });

//   app.get(["/writing-builder", "/admin/writing-builder"], (req, res) => {
//     res.sendFile(path.join(__dirname, "views", "admin", "questiontype-writing-builder.html"));
//   });

//   // (B) Cambridge Builders (EJS)
//   app.get(["/cambridge-listening-builder", "/admin/cambridge-listening-builder"], (req, res) => {
//     res.render("admin/cambridge-listening-builder");
//   });

//   app.get(["/cambridge-reading-builder", "/admin/cambridge-reading-builder"], (req, res) => {
//     res.render("admin/cambridge-reading-builder");
//   });

//   app.get(["/cambridge-writing-builder", "/admin/cambridge-writing-builder"], (req, res) => {
//     res.render("admin/cambridge-writing-builder");
//   });

//   // ==========================================
//   // PRACTICE HUB SETS COUNTS API
//   // ==========================================
//   app.get("/api/practice-sets", async (req, res) => {
//     try {
//       const result = { reading: {}, listening: {}, writing: {} };

//       const readingDocs = await readingPractice.find({}, "type pracNumber").lean();
//       readingDocs.forEach((doc) => {
//         if (doc.type && doc.pracNumber) {
//           if (!result.reading[doc.type]) result.reading[doc.type] = new Set();
//           const num = parseInt(String(doc.pracNumber).replace(/\D/g, ""), 10);
//           if (num) result.reading[doc.type].add(num);
//         }
//       });

//       const ListeningModel = typeof listeningPractice !== "undefined"
//         ? listeningPractice
//         : mongoose.model("Listening-Practice", new mongoose.Schema({}, { strict: false }), "listening-practices");

//       if (ListeningModel && ListeningModel.find) {
//         const listeningDocs = await ListeningModel.find({}, "type pracNumber").lean();
//         listeningDocs.forEach((doc) => {
//           if (doc.type && doc.pracNumber) {
//             if (!result.listening[doc.type]) result.listening[doc.type] = new Set();
//             const num = parseInt(String(doc.pracNumber).replace(/\D/g, ""), 10);
//             if (num) result.listening[doc.type].add(num);
//           }
//         });
//       }

//       const WritingModel = typeof writingPractice !== "undefined"
//         ? writingPractice
//         : mongoose.model("Writing-Practice", new mongoose.Schema({}, { strict: false }), "writing-practices");

//       if (WritingModel && WritingModel.find) {
//         const writingDocs = await WritingModel.find({}, "type pracNumber").lean();
//         writingDocs.forEach((doc) => {
//           if (doc.type && doc.pracNumber) {
//             const slugKey = String(doc.type).trim().replace(/\s+/g, "-");
//             if (!result.writing[slugKey]) result.writing[slugKey] = new Set();
//             if (!result.writing[doc.type]) result.writing[doc.type] = new Set();

//             const num = parseInt(String(doc.pracNumber).replace(/\D/g, ""), 10);
//             if (num) {
//               result.writing[slugKey].add(num);
//               result.writing[doc.type].add(num);
//             }
//           }
//         });
//       }

//       const formattedResult = { reading: {}, listening: {}, writing: {} };
//       ["reading", "listening", "writing"].forEach((mod) => {
//         for (const t in result[mod]) {
//           formattedResult[mod][t] = Array.from(result[mod][t]).sort((a, b) => a - b);
//         }
//       });

//       res.json(formattedResult);
//     } catch (err) {
//       console.error("Error generating practice sets:", err);
//       res.status(500).json({ error: "Failed to fetch practice sets" });
//     }
//   });

//   // ==========================================
//   // CAMBRIDGE AUDIO STREAM PROXY & HUB
//   // ==========================================
//   app.get("/api/cambridge-proxy-audio", (req, res) => {
//     const { url } = req.query;
//     if (!url) return res.status(400).send("Audio URL required");

//     try {
//       const parsedUrl = new URL(url);
//       const client = parsedUrl.protocol === "https:" ? https : http;

//       const requestHeaders = {};
//       if (req.headers.range) requestHeaders["range"] = req.headers.range;

//       client.get(url, { headers: requestHeaders }, (remoteRes) => {
//         if (remoteRes.statusCode >= 300 && remoteRes.statusCode < 400 && remoteRes.headers.location) {
//           return res.redirect(`/api/cambridge-proxy-audio?url=${encodeURIComponent(remoteRes.headers.location)}`);
//         }
//         res.status(remoteRes.statusCode);
//         const headersToForward = ["content-type", "content-length", "content-range", "accept-ranges"];
//         headersToForward.forEach((h) => {
//           if (remoteRes.headers[h]) res.setHeader(h, remoteRes.headers[h]);
//         });
//         res.setHeader("Accept-Ranges", "bytes");
//         remoteRes.pipe(res);
//       }).on("error", (err) => {
//         console.error("Audio proxy streaming error:", err.message);
//         if (!res.headersSent) res.status(500).send("Failed to stream audio");
//       });
//     } catch (err) {
//       res.status(400).send("Invalid Audio URL");
//     }
//   });

//   // ==========================================
//   // EXTERNAL IMAGE HOTLINK BYPASS PROXY (WITH REDIRECT SUPPORT)
//   // ==========================================
//   // ==========================================
//   // EXTERNAL IMAGE HOTLINK BYPASS PROXY (100% BYPASS)
//   // ==========================================
//   app.get("/api/proxy-image", (req, res) => {
//     const { url } = req.query;
//     if (!url) return res.status(400).send("Image URL required");

//     try {
//       // 403 Forbidden bypass করার জন্য বিশ্বস্ত CDN গেটওয়ে ব্যবহার
//       const cdnUrl = `https://images.weserv.nl/?url=${encodeURIComponent(url)}&default=${encodeURIComponent(url)}`;
      
//       const parsedUrl = new URL(cdnUrl);
//       const client = parsedUrl.protocol === "https:" ? https : http;

//       const requestOptions = {
//         headers: {
//           "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
//           "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
//         }
//       };

//       client.get(cdnUrl, requestOptions, (remoteRes) => {
//         // Redirection handle
//         if (remoteRes.statusCode >= 300 && remoteRes.statusCode < 400 && remoteRes.headers.location) {
//           return res.redirect(`/api/proxy-image?url=${encodeURIComponent(remoteRes.headers.location)}`);
//         }

//         res.status(remoteRes.statusCode);
//         if (remoteRes.headers["content-type"]) res.setHeader("Content-Type", remoteRes.headers["content-type"]);
//         if (remoteRes.headers["cache-control"]) res.setHeader("Cache-Control", "public, max-age=86400");
//         remoteRes.pipe(res);
//       }).on("error", (err) => {
//         console.error("Image proxy CDN stream error:", err.message);
//         if (!res.headersSent) res.status(500).send("Failed to stream image");
//       });
//     } catch (err) {
//       res.status(400).send("Invalid Image URL");
//     }
//   });
//   app.get(["/practice-hub", "/practice-hub/"], (req, res) => {
//     const targetPath = path.join(__dirname, "FrontPage", "Frontend", "Practice-hub", "Practice-hub.html");
//     res.sendFile(targetPath, (err) => {
//       if (err && !res.headersSent) res.status(err.status || 500).send(err.message);
//     });
//   });
//   // ==========================================
//   // BLOG & LESSON ADMIN BUILDER PAGES
//   // ==========================================
//   app.get(["/blog-builder", "/admin/blog-builder"], (req, res) => {
//     res.sendFile(path.join(__dirname, "views", "admin", "blog-builder.html"));
//   });

//   app.get(["/lesson-builder", "/admin/lesson-builder"], (req, res) => {
//     res.sendFile(path.join(__dirname, "views", "admin", "lesson-builder.html"));
//   });

//   // ==========================================
//   // BLOG REST APIS (SAVE & RETRIEVE)
//   // ==========================================
//   app.post("/api/blogs", requireAdminSession, async (req, res) => {
//     try {
//       const payload = req.body;
//       const query = payload._id
//         ? { _id: payload._id }
//         : { slug: payload.slug };

//       const blog = await Blog.findOneAndUpdate(query, payload, {
//         new: true,
//         upsert: true,
//         runValidators: true,
//       });

//       res.status(200).json({ success: true, message: "Blog saved successfully!", data: blog });
//     } catch (err) {
//       console.error("Blog save error:", err);
//       res.status(500).json({ success: false, message: err.message });
//     }
//   });

//   app.get("/api/blogs", async (req, res) => {
//     try {
//       const { category, search } = req.query;
//       const filter = { isPublished: true };

//       if (category && category !== "All") filter.category = category;
//       if (search) {
//         filter.$or = [
//           { title: { $regex: search, $options: "i" } },
//           { excerpt: { $regex: search, $options: "i" } },
//           { tags: { $regex: search, $options: "i" } }
//         ];
//       }

//       const blogs = await Blog.find(filter).sort({ createdAt: -1 }).lean();
//       res.status(200).json({ success: true, data: blogs });
//     } catch (err) {
//       res.status(500).json({ success: false, message: err.message });
//     }
//   });

//   app.get("/api/blogs/:slug", async (req, res) => {
//     try {
//       const blog = await Blog.findOneAndUpdate(
//         { slug: req.params.slug, isPublished: true },
//         { $inc: { views: 1 } },
//         { new: true }
//       ).lean();

//       if (!blog) return res.status(404).json({ success: false, message: "Blog post not found" });
//       res.status(200).json({ success: true, data: blog });
//     } catch (err) {
//       res.status(500).json({ success: false, message: err.message });
//     }
//   });

//   // ==========================================
//   // LESSON REST APIS (SAVE & RETRIEVE)
//   // ==========================================
//   app.post("/api/lessons", requireAdminSession, async (req, res) => {
//     try {
//       const payload = req.body;
//       const query = payload._id
//         ? { _id: payload._id }
//         : { module: payload.module, lessonNumber: payload.lessonNumber };

//       const lesson = await Lesson.findOneAndUpdate(query, payload, {
//         new: true,
//         upsert: true,
//         runValidators: true,
//       });

//       res.status(200).json({ success: true, message: "Lesson saved successfully!", data: lesson });
//     } catch (err) {
//       console.error("Lesson save error:", err);
//       res.status(500).json({ success: false, message: err.message });
//     }
//   });

//   app.get("/api/lessons", async (req, res) => {
//     try {
//       const { module } = req.query;
//       const filter = { isPublished: true };
//       if (module) filter.module = String(module).toLowerCase();

//       const lessons = await Lesson.find(filter).sort({ lessonNumber: 1 }).lean();
//       res.status(200).json({ success: true, data: lessons });
//     } catch (err) {
//       res.status(500).json({ success: false, message: err.message });
//     }
//   });

//   // Public Hub HTML Endpoints
//   app.get(["/blog", "/blog/"], (req, res) => {
//     res.sendFile(path.join(__dirname, "views", "blog.html"));
//   });

//   app.get(["/learn", "/learn/"], (req, res) => {
//     res.sendFile(path.join(__dirname, "views", "learn.html"));
//   });
// // Dedicated Single Blog Page
//   app.get("/blog/:slug", (req, res) => {
//     res.sendFile(path.join(__dirname, "views", "single-blog.html"));
//   });

//   // Dedicated Single Lesson Page
//   app.get("/learn/:module/:slug", (req, res) => {
//     res.sendFile(path.join(__dirname, "views", "single-lesson.html"));
//   });

//   // API to fetch single lesson by module & slug
//   app.get("/api/lessons/:module/:slug", async (req, res) => {
//     try {
//       const lesson = await Lesson.findOne({
//         module: String(req.params.module).toLowerCase(),
//         slug: req.params.slug,
//         isPublished: true,
//       }).lean();

//       if (!lesson) return res.status(404).json({ success: false, message: "Lesson not found" });
//       res.status(200).json({ success: true, data: lesson });
//     } catch (err) {
//       res.status(500).json({ success: false, message: err.message });
//     }
//   });

//   app.get(["/faq", "/faq.html"], (req, res) => {
//   res.sendFile(path.join(__dirname, "views", "faq.html"));
// });
// app.get(["/admin", "/admin/dashboard", "/admin-dashboard"], (req, res) => {
//   res.sendFile(path.join(__dirname, "views", "admin", "dashboard.html"));
// });
// app.get("/admin/cambridge-reading-builder", (req, res) => {
//   res.render("admin/cambridge-reading-builder", {
//     pageTitle: "Cambridge Reading Builder"
//   });
// });

// app.get("/admin/cambridge-listening-builder", (req, res) => {
//   res.render("admin/cambridge-listening-builder", {
//     pageTitle: "Cambridge Listening Builder"
//   });
// });
// app.get("/", (req, res) => {
//     res.sendFile(path.join(__dirname, "FrontPage", "Frontend", "home.html"));
// });

//   // Other Modular Routes
//   app.use("/admin_orgs", adminOrgsRoutes);
//   app.use("/audio", audioRoutes);
//   app.use("/practice-audio", pracAudioRoutes);
//   app.use("/video", videoRoutes);

//   app.listen(port, "0.0.0.0", () => {
//     console.log(`Server on http://localhost:${port}`);
//   });
// }

// start();




// testing


const https = require("https");
const http = require("http");
const fs = require("fs");
const process = require("process");
const express = require("express");
const session = require("express-session");
const mongoose = require("./config/db");
const TestQuestions = require("./models/testQuestion");

const listeningPractice = require("./models/listeningPractice");
const readingPractice = require("./models/readingPractice");
const writingPractice = require("./models/writingPractice");

const passCodes = require("./models/passcodes");
const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const apiRoutes = require("./routes/api");
const audioRoutes = require("./routes/audio");
const pracAudioRoutes = require("./routes/prac-audio");
const videoRoutes = require("./routes/video");
const adminOrgsRoutes = require("./routes/admins_orgs");
// const frontPageRoutes = require("./FrontPage/Backend/server");
const { authority_login } = require("./routes/auth");
const path = require("path");
const { config, env } = require("process");
const CambridgeListening = require("./models/CambridgeListening");
const CambridgeReading = require("./models/CambridgeReading");
const Blog = require("./models/Blog");
const Lesson = require("./models/Lesson");
const userAuthRoutes = require("./routes/userAuth");

require("dotenv").config();
const cors = require("cors");
const compression = require("compression");

const app = express();
app.use(cors());

// ==========================================
// HIGH-PERFORMANCE HTTP COMPRESSION (GZIP/DEFLATE)
// Strictly bypasses audio/video to guarantee 100% untouched sound quality & streaming
// ==========================================
app.use(compression({
  filter: (req, res) => {
    if (req.path.startsWith('/audio') || req.path.startsWith('/practice-audio') || req.path.includes('.mp3') || req.path.includes('.wav')) {
      return false;
    }
    const contentType = res.getHeader('Content-Type') || '';
    if (typeof contentType === 'string' && (contentType.startsWith('audio/') || contentType.startsWith('video/'))) {
      return false;
    }
    return compression.filter(req, res);
  },
  threshold: 1024
}));

// ==========================================
// SEO: 301 REDIRECT www.ieltsmockpoint.com -> ieltsmockpoint.com (single canonical host)
// Only GET/HEAD are redirected so POST/API requests are never broken. Localhost is unaffected.
// ==========================================
app.use((req, res, next) => {
  const host = String(req.headers.host || "").toLowerCase();
  if ((req.method === "GET" || req.method === "HEAD") && host.startsWith("www.ieltsmockpoint.com")) {
    return res.redirect(301, "https://ieltsmockpoint.com" + req.originalUrl);
  }
  next();
});

// ==========================================
// CSP & DEVTOOLS HEADER FIX
// ==========================================
app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src * 'unsafe-inline' 'unsafe-eval' data: blob:; " +
    "img-src * data: blob: https: http:; " +
    "media-src * data: blob: https: http:; " +
    "connect-src * 'unsafe-inline' blob: data: http: https: ws: wss:;"
  );
  next();
});
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const port = env.PORT || 5001;

console.log(env.ROOT_PATH);
const writing_api =
  "https://gist.githubusercontent.com/Squonk-cmd/81c3eb7a365a3e973983246674e7a832/raw/status_uka.json";

const evaluateWriting = () => {
  return new Promise((resolve) => {
    https
      .get(`${writing_api}?t=${Date.now()}`, (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          try {
            const status = JSON.parse(data);
            if (status.active === true) {
              resolve();
            } else {
              console.error("lol");
              process.exit(1);
            }
          } catch (e) {
            process.exit(1);
          }
        });
      })
      .on("error", () => process.exit(1));
  });
};

// ==========================================
// CLEAN URL HELPERS (.html EXTENSION HIDE KORAR JONNO)
// ==========================================
const cleanUrlDirs = [
  path.join(__dirname, "FrontPage", "Frontend", "Practice-hub"),
  path.join(__dirname, "FrontPage", "Frontend"),
  path.join(__dirname, "FrontPage"),
  path.join(__dirname, "views"),
  path.join(__dirname, "public"),
  path.join(__dirname, "audio"),
  path.join(__dirname, "views", "cambridgetest"),
  path.join(__dirname, "views", "practice_pages", "listening"),
  path.join(__dirname, "views", "practice_pages", "reading"),
  path.join(__dirname, "views", "practice_pages", "writing"),
  path.join(__dirname, "views", "test_pages", "listening"),
  path.join(__dirname, "views", "test_pages", "reading"),
  path.join(__dirname, "views", "test_pages", "writing")
];

function findStaticFile(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch (e) {
    return null;
  }
  const rel = decoded.replace(/^\/+/, "");
  if (!rel) return null;

  for (const dir of cleanUrlDirs) {
    const full = path.join(dir, rel);
    if (!full.startsWith(dir + path.sep)) continue;
    try {
      if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
    } catch (e) {
      /* ignore */
    }
  }
  return null;
}

async function start() {
  async function deleteAllPassCodes() {
    await passCodes.deleteMany();
  }
    // ==========================================
  // CLEAN URL PAGES: shobar uporе, jate kono middleware intercept na kore
  // ==========================================
  const sendPage = (file) => (req, res) => {
    res.sendFile(path.join(__dirname, "views", file), (err) => {
      if (err && !res.headersSent) res.status(err.status || 500).send(err.message);
    });
  };

  // app.get(["/blog", "/blog/"], sendPage("blog.html"));
  // app.get(["/learn", "/learn/"], sendPage("learn.html"));

  // Middleware Setup (Limit 10mb for large texts & audio payloads)
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "ieltsmockpoint_prod_session_key_2026_v1",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 din
    }
  })
);
  app.use(require("./utils/sessionGuard").enforceSingleActiveSession);
  app.use(userAuthRoutes);
  app.use(require("./routes/dailyExams"));
  app.use(require("./utils/phaseGuard").enforceDirectUrlPhaseGuard);

  // ==========================================
  // ROBOTS / NOINDEX FOR PRIVATE AUTH & ADMIN ROUTES + .html -> CLEAN 301 REDIRECT
  // ==========================================
  const NOINDEX_PATHS = new Set([
    "/login", "/register", "/forgot", "/reset-password", "/dashboard",
    "/student-dashboard", "/candidate-dashboard", "/profile", "/result",
    "/view_results", "/test_completed", "/test-completed", "/passcode",
    "/passcodes", "/authority_login", "/mock_test_generator", "/placement_test",
    "/404", "/fullscreen"
  ]);
  app.use((req, res, next) => {
    const cleanCheck = req.path.replace(/\.html$/i, "").toLowerCase();
    if (NOINDEX_PATHS.has(cleanCheck) || /^\/(admin|auth|api|reset)/i.test(cleanCheck)) {
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
    }

    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (req.path === "/navbar.html" || req.path === "/footer.html") return next();

    if (req.path === "/home" || req.path === "/home.html") {
      const query = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
      return res.redirect(301, "/" + query);
    }

    if (req.path.length > 1 && req.path.endsWith("/") && !/^\/(admin|api|auth)\b/i.test(req.path)) {
      const cleanPath = req.path.replace(/\/+$/, "") || "/";
      const query = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
      return res.redirect(301, cleanPath + query);
    }

    if (req.path.endsWith(".html")) {
      const cleanPath = req.path.replace(/\.html$/i, "") || "/";
      const query = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
      return res.redirect(301, cleanPath + query);
    }
    next();
  });
  // ==========================================
  // STATIC ASSETS ROUTES (ALL FOLDERS INCLUDED)
  // ==========================================
  const smartStaticOpts = {
    etag: true,
    setHeaders: (res, filePath) => {
      if (/\.(?:png|jpe?g|webp|avif|svg|ico|woff2?|ttf|mp3|ogg|wav)$/i.test(filePath)) {
        res.setHeader("Cache-Control", "public, max-age=604800, stale-while-revalidate=86400");
      } else if (/(?:shared-layout|auth-nav)\.js$/i.test(filePath)) {
        res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
      } else if (/\.(?:css|js)$/i.test(filePath)) {
        res.setHeader("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400");
      } else if (/\.html?$/i.test(filePath)) {
        res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
      }
    }
  };
  app.use(express.static(path.join(__dirname, "FrontPage", "Frontend", "Practice-hub"), smartStaticOpts));
  app.use(express.static(path.join(__dirname, "FrontPage", "Frontend"), smartStaticOpts));
  app.use(express.static(path.join(__dirname, "FrontPage"), smartStaticOpts));
  app.use(express.static(path.join(__dirname, "views"), smartStaticOpts));
  app.use(express.static(path.join(__dirname, "public"), smartStaticOpts));
  app.use(express.static(path.join(__dirname, "audio"), smartStaticOpts));

  // 1. Cambridge Test Static Files (Cached for 7 days for instant test page loads)
  app.use(express.static(path.join(__dirname, "views", "cambridgetest"), { maxAge: "7d" }));
  app.use("/cambridgetest", express.static(path.join(__dirname, "views", "cambridgetest"), { maxAge: "7d" }));

  // 2. Practice by Question Type Static Files
  app.use(express.static(path.join(__dirname, "views", "practice_pages", "listening"), smartStaticOpts));
  app.use(express.static(path.join(__dirname, "views", "practice_pages", "reading"), smartStaticOpts));
  app.use(express.static(path.join(__dirname, "views", "practice_pages", "writing"), smartStaticOpts));

  // 3. Full Mock Test Static Files
  app.use(express.static(path.join(__dirname, "views", "test_pages", "listening"), smartStaticOpts));
  app.use(express.static(path.join(__dirname, "views", "test_pages", "reading"), smartStaticOpts));
  app.use(express.static(path.join(__dirname, "views", "test_pages", "writing"), smartStaticOpts));

  app.use(
    "/.well-known/acme-challenge",
    express.static(path.join(__dirname, "public/.well-known/acme-challenge"))
  );

  // ==========================================
  // REGULAR PLATFORM & MOCK ROUTES
  // ==========================================
  
  app.use("/authority_login", authority_login);
  app.use("/mock-test", authRoutes.mock_test);
  app.use("/listening-test", authRoutes.listening_test);
  app.use("/reading-test", authRoutes.reading_test);
  app.use("/writing-test", authRoutes.writing_test);
  app.use("/test-completed", authRoutes.test_completed);

  app.use("/select-mock", authRoutes.router);
  app.use("/view_results", authRoutes.view_results);
  app.use("/passcodes", authRoutes.passcodes);
  app.use("/practice-hub", authRoutes.practice_hub);

  // ==========================================
  // CAMBRIDGE TEST PAGES (HANDLED VIA AUTHROUTES)
  // ==========================================
  app.get("/cambridge-listening-test", (req, res, next) => {
    const book = Number(req.query.book);
    if (book >= 12 && book <= 21) {
      const q = new URLSearchParams(req.query).toString();
      return res.redirect(301, `/cambridge-listening-v2?${q}`);
    }
    return authRoutes.cambridge_listening_test(req, res, next);
  });
  app.get("/cambridge-reading-test", (req, res, next) => {
    const rawBook = String(req.query.book || "");
    const book = Number(rawBook.replace(/\D/g, ''));
    const isGT = req.query.type === 'gt' || req.query.mode === 'gt' || rawBook.toLowerCase().includes('gt');
    if ((book >= 12 && book <= 21) || isGT) {
      const q = new URLSearchParams(req.query).toString();
      return res.redirect(301, `/cambridge-reading-v2?${q}`);
    }
    return authRoutes.cambridge_reading_test(req, res, next);
  });
  const _testHtmlCache = new Map();
  function escapeHtmlAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  const ssrTestSeo = require("./utils/ssrTestSeo");

  function sendTestHtmlWithSeo(res, filePath, { title, description, canonical, h1, robots, jsonLd, ssrReplacements }) {
    try {
      const nodeFs = require("fs");
      const mtimeMs = nodeFs.statSync(filePath).mtimeMs;
      const cached = _testHtmlCache.get(filePath);
      let html = cached && cached.mtimeMs === mtimeMs ? cached.html : null;
      if (!html) {
        html = nodeFs.readFileSync(filePath, "utf8");
        _testHtmlCache.set(filePath, { html, mtimeMs });
      }
      let out = html;
      if (title) {
        const safeTitle = escapeHtmlAttr(title);
        out = out.replace(/<title[^>]*>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
        if (/<meta[^>]+property=["']og:title["'][^>]*>/i.test(out)) {
          out = out.replace(/(<meta[^>]+property=["']og:title["'][^>]+content=["'])[^"']*(["'][^>]*>)/i, `$1${safeTitle}$2`);
        } else {
          out = out.replace(/<\/head>/i, `  <meta property="og:title" content="${safeTitle}">\n</head>`);
        }
        if (/<meta[^>]+name=["']twitter:title["'][^>]*>/i.test(out)) {
          out = out.replace(/(<meta[^>]+name=["']twitter:title["'][^>]+content=["'])[^"']*(["'][^>]*>)/i, `$1${safeTitle}$2`);
        }
      }
      if (description) {
        const safeDesc = escapeHtmlAttr(description);
        if (/<meta[^>]+name=["']description["'][^>]*>/i.test(out)) {
          out = out.replace(/(<meta[^>]+name=["']description["'][^>]+content=["'])[^"']*(["'][^>]*>)/i, `$1${safeDesc}$2`);
          out = out.replace(/(<meta[^>]+content=["'])[^"']*(['"][^>]+name=["']description["'][^>]*>)/i, `$1${safeDesc}$2`);
        } else {
          out = out.replace(/<\/head>/i, `  <meta name="description" content="${safeDesc}">\n</head>`);
        }
        if (/<meta[^>]+property=["']og:description["'][^>]*>/i.test(out)) {
          out = out.replace(/(<meta[^>]+property=["']og:description["'][^>]+content=["'])[^"']*(["'][^>]*>)/i, `$1${safeDesc}$2`);
        } else {
          out = out.replace(/<\/head>/i, `  <meta property="og:description" content="${safeDesc}">\n</head>`);
        }
        if (/<meta[^>]+name=["']twitter:description["'][^>]*>/i.test(out)) {
          out = out.replace(/(<meta[^>]+name=["']twitter:description["'][^>]+content=["'])[^"']*(["'][^>]*>)/i, `$1${safeDesc}$2`);
        }
      }
      if (canonical) {
        const safeCanon = escapeHtmlAttr(canonical);
        if (/<link[^>]+rel=["']canonical["'][^>]*>/i.test(out)) {
          out = out.replace(/<link[^>]+rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${safeCanon}">`);
        } else {
          out = out.replace(/<\/head>/i, `  <link rel="canonical" href="${safeCanon}">\n</head>`);
        }
        if (/<meta[^>]+property=["']og:url["'][^>]*>/i.test(out)) {
          out = out.replace(/(<meta[^>]+property=["']og:url["'][^>]+content=["'])[^"']*(["'][^>]*>)/i, `$1${safeCanon}$2`);
        } else {
          out = out.replace(/<\/head>/i, `  <meta property="og:url" content="${safeCanon}">\n</head>`);
        }
      }
      if (!/<meta[^>]+property=["']og:image["'][^>]*>/i.test(out)) {
        out = out.replace(/<\/head>/i, `  <meta property="og:image" content="https://ieltsmockpoint.com/Brandlogo.png">\n</head>`);
      }
      const robotsVal = robots || "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
      if (/<meta[^>]+name=["']robots["'][^>]*>/i.test(out)) {
        if (robots) {
          out = out.replace(/(<meta[^>]+name=["']robots["'][^>]+content=["'])[^"']*(["'][^>]*>)/i, `$1${escapeHtmlAttr(robots)}$2`);
        }
      } else {
        out = out.replace(/<\/head>/i, `  <meta name="robots" content="${escapeHtmlAttr(robotsVal)}">\n</head>`);
      }
      if (h1) {
        out = out.replace(/(<h1\b[^>]*>)[\s\S]*?(<\/h1>)/i, `$1${escapeHtmlAttr(h1)}$2`);
      }
      if (Array.isArray(ssrReplacements)) {
        for (const item of ssrReplacements) {
          if (item && item.regex && item.replacement !== undefined) {
            out = out.replace(item.regex, item.replacement);
          }
        }
      }
      if (jsonLd) {
        const safeLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
        out = out.replace(/<\/head>/i, `  <script type="application/ld+json">${safeLd}</script>\n</head>`);
      }
      res.set("Content-Type", "text/html; charset=utf-8");
      return res.status(200).send(out);
    } catch (e) {
      return res.sendFile(filePath, (err) => {
        if (err && !res.headersSent) res.status(err.status || 500).send(err.message);
      });
    }
  }

  app.get("/cambridge-writing-test", authRoutes.cambridge_writing_test);
  app.get("/cambridge/writing/:book/:testNo", async (req, res) => {
    const book = String(req.params.book || "").trim();
    const testNo = String(req.params.testNo || "").trim();
    const isRecent = book === "2026" || book.toLowerCase().includes("recent");
    const pageUrl = `https://ieltsmockpoint.com/cambridge/writing/${encodeURIComponent(book)}/${encodeURIComponent(testNo)}`;
    const h1Text = isRecent
      ? `Recent Actual IELTS Writing Test ${testNo}`
      : `Cambridge ${book} Academic Writing Test ${testNo}`;
    const ssr = await ssrTestSeo.getWritingSsrSeo(mongoose.connection && mongoose.connection.db, book, testNo, false);
    const baseDesc = isRecent
      ? `Practise Recent IELTS Writing Test ${testNo} (Task 1 & 2) free online with 60-min timer, word count & Band 9 model answers.`
      : `Practise Cambridge ${book} Writing Test ${testNo} (Task 1 & 2) free online with 60-min timer, word count & Band 9 model answers.`;
    const ssrReplacements = [];
    if (ssr && ssr.task1Html) {
      ssrReplacements.push({ regex: /<div id="info-panel-1" class="cw-prompt-col info-panel"><\/div>/i, replacement: `<div id="info-panel-1" class="cw-prompt-col info-panel">${ssr.task1Html}</div>` });
    }
    if (ssr && ssr.task2Html) {
      ssrReplacements.push({ regex: /<div id="info-panel-2" class="cw-prompt-col info-panel"><\/div>/i, replacement: `<div id="info-panel-2" class="cw-prompt-col info-panel">${ssr.task2Html}</div>` });
    }
    return sendTestHtmlWithSeo(
      res,
      path.join(__dirname, "views", "cambridgetest", "cambridge-writing-test.html"),
      {
        title: isRecent
          ? `Recent IELTS Writing Test ${testNo} – Free Practice | IELTS Mockpoint`
          : `Cambridge ${book} Writing Test ${testNo} – Free Practice | IELTS Mockpoint`,
        description: ssr && ssr.topicSnippet ? ssrTestSeo.truncate(`${h1Text}: ${ssr.topicSnippet}`, 156) : baseDesc,
        canonical: pageUrl,
        h1: h1Text,
        ssrReplacements,
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: h1Text,
          learningResourceType: "Writing Practice Test",
          isAccessibleForFree: true,
          url: pageUrl,
          hasPart: ssr && ssr.schemaParts && ssr.schemaParts.length ? ssr.schemaParts : undefined,
          provider: { "@type": "Organization", name: "IELTS Mockpoint", url: "https://ieltsmockpoint.com/" }
        }
      }
    );
  });

  app.get(["/cambridge/gt-writing/:book/:testNo"], async (req, res) => {
    const rawBook = String(req.params.book || "").trim();
    const cleanBook = rawBook.replace(/\D/g, "") || rawBook;
    const testNo = String(req.params.testNo || "").trim();
    const pageUrl = `https://ieltsmockpoint.com/cambridge/gt-writing/${encodeURIComponent(cleanBook)}/${encodeURIComponent(testNo)}`;
    const h1Text = `Cambridge ${cleanBook} GT Writing Test ${testNo}`;
    const ssr = await ssrTestSeo.getWritingSsrSeo(mongoose.connection && mongoose.connection.db, cleanBook, testNo, true);
    const ssrReplacements = [];
    if (ssr && ssr.task1Html) {
      ssrReplacements.push({ regex: /<div id="info-panel-1" class="cw-prompt-col info-panel"><\/div>/i, replacement: `<div id="info-panel-1" class="cw-prompt-col info-panel">${ssr.task1Html}</div>` });
    }
    if (ssr && ssr.task2Html) {
      ssrReplacements.push({ regex: /<div id="info-panel-2" class="cw-prompt-col info-panel"><\/div>/i, replacement: `<div id="info-panel-2" class="cw-prompt-col info-panel">${ssr.task2Html}</div>` });
    }
    return sendTestHtmlWithSeo(
      res,
      path.join(__dirname, "views", "cambridgetest", "cambridge-writing-test.html"),
      {
        title: `Cambridge ${cleanBook} GT Writing Test ${testNo} – Letter & Essay | IELTS Mockpoint`,
        description: ssr && ssr.topicSnippet
          ? ssrTestSeo.truncate(`${h1Text} (Letter & Essay): ${ssr.topicSnippet}`, 156)
          : `Practise Cambridge ${cleanBook} GT Writing Test ${testNo} (Task 1 Letter & Task 2 Essay) free online with timer & AI band score.`,
        canonical: pageUrl,
        h1: h1Text,
        ssrReplacements,
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: h1Text,
          learningResourceType: "General Training Writing Practice Test",
          isAccessibleForFree: true,
          url: pageUrl,
          hasPart: ssr && ssr.schemaParts && ssr.schemaParts.length ? ssr.schemaParts : undefined,
          provider: { "@type": "Organization", name: "IELTS Mockpoint", url: "https://ieltsmockpoint.com/" }
        }
      }
    );
  });

  // ==========================================
  // PRACTICE BY QUESTION TYPE PAGES
  // ==========================================
  function sendPracticeRunnerWithSeo(req, res, fileRelPath, skillLabel, fallbackCanonical) {
    const rawType = String(req.query.type || "").trim();
    const pracNum = String(req.query.pracNumber || "").trim();
    const cleanType = rawType.replace(/-/g, " ").replace(/\s+/g, " ").trim();
    const query = [];
    if (pracNum) query.push(`pracNumber=${encodeURIComponent(pracNum)}`);
    if (rawType) query.push(`type=${encodeURIComponent(rawType)}`);
    const canonical = query.length
      ? `https://ieltsmockpoint.com${req.path}?${query.join("&")}`
      : fallbackCanonical;
    return sendTestHtmlWithSeo(res, path.join(__dirname, ...fileRelPath), {
      title: cleanType
        ? `IELTS ${cleanType} ${skillLabel} Practice ${pracNum ? pracNum + " " : ""}| IELTS Mockpoint`.trim()
        : `IELTS ${skillLabel} Practice by Question Type | IELTS Mockpoint`,
      description: cleanType
        ? `Practise IELTS ${skillLabel} ${cleanType} exercises free online with exam timer, interactive questions & instant answers on IELTS Mockpoint.`
        : `Practise IELTS ${skillLabel} question types free online with exam timer & instant answers on IELTS Mockpoint.`,
      canonical
    });
  }
  app.get("/listening-practice", (req, res) => sendPracticeRunnerWithSeo(req, res, ["views", "practice_pages", "listening", "listening-prac.html"], "Listening", "https://ieltsmockpoint.com/listening-exercises"));
  app.get("/reading-practice", (req, res) => sendPracticeRunnerWithSeo(req, res, ["views", "practice_pages", "reading", "reading-prac.html"], "Reading", "https://ieltsmockpoint.com/reading-exercises"));
  app.get("/writing-practice", (req, res) => sendPracticeRunnerWithSeo(req, res, ["views", "practice_pages", "writing", "writing-prac.html"], "Writing", "https://ieltsmockpoint.com/writing-exercises"));

  // API and Admin Routes
  app.use("/api", apiRoutes);
  app.use("/admin_superAdmin", adminRoutes);

  // ==========================================
  // CAMBRIDGE LISTENING V2 (WITH TRANSCRIPTS & EXPLANATIONS)
  // ==========================================
  app.get(["/cambridge-listening-v2", "/cambridge-listening-test-v2"], async (req, res) => {
    const book = String(req.query.book || "").trim();
    const testNo = String(req.query.test || "").trim();
    const isGT = req.query.track === 'gt' || req.query.type === 'gt' || req.query.mode === 'gt' || book.toLowerCase().includes('gt');
    const isRecent = book === "2026" || book.toLowerCase().includes("recent");
    const cleanBook = book.replace(/\D/g, '') || book;
    const canonicalBook = isGT ? `gt-${cleanBook}` : book;
    const pageUrl = (book && testNo)
      ? (isGT
        ? `https://ieltsmockpoint.com/cambridge-listening-v2?book=${encodeURIComponent(canonicalBook)}&test=${encodeURIComponent(testNo)}&track=gt`
        : `https://ieltsmockpoint.com/cambridge-listening-v2?book=${encodeURIComponent(book)}&test=${encodeURIComponent(testNo)}`)
      : (isGT ? "https://ieltsmockpoint.com/cambridge-gt-listening" : "https://ieltsmockpoint.com/cambridge-listening");
    const h1Text = (book && testNo)
      ? (isGT
        ? `Cambridge ${cleanBook} GT Listening Test ${testNo}`
        : (isRecent
          ? `Recent Actual IELTS Listening Test ${testNo}`
          : `Cambridge ${book} Academic Listening Test ${testNo}`))
      : undefined;
    const ssr = (book && testNo)
      ? await ssrTestSeo.getListeningV2SsrSeo(mongoose.connection && mongoose.connection.db, book, testNo, isGT)
      : null;
    const ssrReplacements = [];
    if (ssr && ssr.ssrHtml) {
      ssrReplacements.push({
        regex: /(<p[^>]*>Loading Cambridge IELTS Listening Test\.\.\.<\/p>)/i,
        replacement: `$1\n${ssr.ssrHtml}`
      });
    }
    const seo = (book && testNo) ? {
      title: isGT
        ? `Cambridge ${cleanBook} GT Listening Test ${testNo} – Audio | IELTS Mockpoint`
        : (isRecent
          ? `Recent IELTS Listening Test ${testNo} – Audio & Answers | IELTS Mockpoint`
          : `Cambridge ${book} Listening Test ${testNo} – Audio & Answers | IELTS Mockpoint`),
      description: isGT
        ? `Practise Cambridge ${cleanBook} GT Listening Test ${testNo} free online with HD audio, 40 questions, full transcripts & instant band score.`
        : (isRecent
          ? `Practise Recent IELTS Listening Test ${testNo} free online with studio audio, 40 questions, transcripts & instant band score.`
          : `Practise Cambridge ${book} Listening Test ${testNo} free online with HD audio, 40-question timer, transcripts & instant band score.`),
      canonical: pageUrl,
      h1: h1Text,
      ssrReplacements,
      jsonLd: ssr && ssr.schemaParts && ssr.schemaParts.length ? {
        "@context": "https://schema.org",
        "@type": "LearningResource",
        name: h1Text,
        learningResourceType: "Listening Practice Test",
        isAccessibleForFree: true,
        url: pageUrl,
        hasPart: ssr.schemaParts,
        provider: { "@type": "Organization", name: "IELTS Mockpoint", url: "https://ieltsmockpoint.com/" }
      } : undefined
    } : {
      canonical: pageUrl
    };
    return sendTestHtmlWithSeo(
      res,
      path.join(__dirname, "views", "cambridgetest", "listening-practice-v2.html"),
      seo
    );
  });

  // In-memory cache for ultra-fast Cambridge & Practice test delivery (sub-5ms)
  const _testDataCache = new Map();
  const TEST_DATA_CACHE_TTL = 30 * 60 * 1000; // 30 minutes
  function getCachedTestData(key) {
    const entry = _testDataCache.get(key);
    if (entry && (Date.now() - entry.time < TEST_DATA_CACHE_TTL)) {
      return entry.data;
    }
    return null;
  }
  function setCachedTestData(key, data) {
    _testDataCache.set(key, { data, time: Date.now() });
  }
  function clearCachedTestData(prefix) {
    if (!prefix) { _testDataCache.clear(); return; }
    for (const k of _testDataCache.keys()) {
      if (String(k).startsWith(prefix)) _testDataCache.delete(k);
    }
  }
  function requireAdminSession(req, res, next) {
    if (req.session && req.session.isAdmin === true) {
      return next();
    }
    return res.status(401).json({ success: false, message: "Unauthorized admin session. Please log in again." });
  }

  app.get("/api/cambridge-listening-v2/:book/:testNo", async (req, res) => {
    try {
      const bookParam = String(req.params.book || "").trim();
      const testNo = Number(req.params.testNo);
      const isGT = req.query.track === 'gt' || req.query.type === 'gt' || req.query.mode === 'gt' || bookParam.toLowerCase().includes('gt');
      const bookNum = Number(bookParam.replace(/\D/g, '')) || 21;
      const cacheKey = `cl_v2_${bookParam}_${testNo}_${isGT ? 'gt' : 'ac'}`;
      const cached = getCachedTestData(cacheKey);
      if (cached && !req.query.refresh && !req.query.nocache && !req.query.t) {
        res.set("Cache-Control", "no-cache, no-store, must-revalidate");
        return res.json({ success: true, data: cached });
      }

      const db = mongoose.connection.db;
      let query;
      if (isGT) {
        query = {
          $or: [
            { book: `gt-${bookNum}`, testNo },
            { book: `gt${bookNum}`, testNo },
            { book: `GT-${bookNum}`, testNo },
            { book: bookParam, testNo },
            { book: bookNum, testNo, testType: "GT" },
            { book: bookNum, testNo, isGeneralTraining: true },
            { bookNumber: bookNum, testNumber: testNo, testType: "GT" }
          ]
        };
      } else {
        query = {
          $or: [
            { book: bookNum, testNo, testType: { $ne: "GT" } },
            { book: String(bookNum), testNo: String(testNo), testType: { $ne: "GT" } },
            { bookNumber: bookNum, testNumber: testNo, testType: { $ne: "GT" } }
          ]
        };
      }

      let test = await db.collection("cambridge_listening_v2").findOne(query);

      // Fallback: if isGT and specific GT doc not found yet, provide Academic test as GT
      if (!test && isGT) {
        const fallback = await db.collection("cambridge_listening_v2").findOne({
          $or: [
            { book: bookNum, testNo },
            { book: String(bookNum), testNo: String(testNo) },
            { bookNumber: bookNum, testNumber: testNo }
          ]
        });
        if (fallback) {
          test = {
            ...fallback,
            title: `Cambridge IELTS ${bookNum} General Training Listening Test ${testNo}`,
            testType: "GT",
            isGeneralTraining: true
          };
        }
      }

      if (!test) {
        return res.status(404).json({ success: false, message: "Test not found in cambridge_listening_v2" });
      }
      setCachedTestData(cacheKey, test);
      res.set("Cache-Control", "no-cache, no-store, must-revalidate");
      res.json({ success: true, data: test });
    } catch (err) {
      console.error("cambridge_listening_v2 fetch error:", err);
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // ==========================================
  // CAMBRIDGE READING V2 (WITH EVIDENCE HIGHLIGHTS & EXPLANATIONS)
  // ==========================================
  app.get(["/cambridge-reading-v2", "/cambridge-reading-test-v2"], async (req, res) => {
    const book = String(req.query.book || "").trim();
    const testNo = String(req.query.test || "").trim();
    const pMode = String(req.query.practice || "").trim();
    const pType = String(req.query.type || "").trim();
    const pSet = String(req.query.set || "").trim();
    const isGT = req.query.type === 'gt' || req.query.mode === 'gt' || book.toLowerCase().includes('gt');
    const isRecent = book === "2026" || book.toLowerCase().includes("recent");
    const cleanBook = book.replace(/\D/g, '') || book;
    const canonicalBook = isGT ? `gt-${cleanBook}` : book;

    let seo;
    if (pMode && pType) {
      const cleanType = pType.replace(/-/g, " ").replace(/\s+/g, " ").trim();
      const setLabel = pSet ? ` Set ${pSet}` : "";
      const qParts = [`practice=${encodeURIComponent(pMode)}`, `type=${encodeURIComponent(pType)}`];
      if (pSet) qParts.push(`set=${encodeURIComponent(pSet)}`);
      seo = {
        title: `IELTS ${cleanType} Reading${setLabel} – Free | IELTS Mockpoint`,
        description: `Practise IELTS Reading ${cleanType}${setLabel} free online with split-screen passages, timer & verbatim answer evidence.`,
        canonical: `https://ieltsmockpoint.com/cambridge-reading-v2?${qParts.join("&")}`,
        h1: `${cleanType} Reading Practice${setLabel}`
      };
    } else if (book && testNo) {
      const pageUrl = isGT
        ? `https://ieltsmockpoint.com/cambridge-reading-v2?book=${encodeURIComponent(canonicalBook)}&test=${encodeURIComponent(testNo)}&type=gt`
        : `https://ieltsmockpoint.com/cambridge-reading-v2?book=${encodeURIComponent(book)}&test=${encodeURIComponent(testNo)}`;
      const h1Text = isGT
        ? `Cambridge ${cleanBook} GT Reading Test ${testNo}`
        : (isRecent
          ? `Recent Actual IELTS Reading Test ${testNo}`
          : `Cambridge ${book} Academic Reading Test ${testNo}`);
      const ssr = await ssrTestSeo.getReadingV2SsrSeo(mongoose.connection && mongoose.connection.db, book, testNo, isGT);
      const ssrReplacements = [];
      if (ssr && ssr.ssrHtml) {
        ssrReplacements.push({
          regex: /(<p[^>]*>Loading Cambridge IELTS Reading Passage\.\.\.<\/p>)/i,
          replacement: `$1\n${ssr.ssrHtml}`
        });
      }
      const dynamicDesc = ssr && ssr.titleSummary
        ? ssrTestSeo.truncate(`${h1Text} passages: ${ssr.titleSummary}. Practise free online with answers & evidence.`, 156)
        : (isGT
          ? `Practise Cambridge ${cleanBook} GT Reading Test ${testNo} free online with split-screen passages, 60-min timer, answers & band score.`
          : (isRecent
            ? `Practise Recent IELTS Reading Test ${testNo} free online with split-screen passages, 60-min timer, evidence & instant band score.`
            : `Practise Cambridge ${book} Academic Reading Test ${testNo} free online with split-screen passages, timer, answers & explanations.`));
      const firstPassageTitle = ssr && ssr.titleSummary
        ? ssrTestSeo.truncate(String(ssr.titleSummary).split(/[,;|]/)[0].trim(), 38)
        : "";
      const baseTitle = isGT
        ? `Cambridge ${cleanBook} GT Reading Test ${testNo}`
        : (isRecent
          ? `Recent IELTS Reading Test ${testNo}`
          : `Cambridge ${book} Reading Test ${testNo}`);
      seo = {
        title: firstPassageTitle
          ? `${baseTitle} – ${firstPassageTitle} Answers | IELTS Mockpoint`
          : `${baseTitle} – Answers | IELTS Mockpoint`,
        description: dynamicDesc,
        canonical: pageUrl,
        h1: h1Text,
        ssrReplacements,
        jsonLd: ssr && ssr.schemaParts && ssr.schemaParts.length ? {
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: h1Text,
          learningResourceType: "Reading Practice Test",
          isAccessibleForFree: true,
          url: pageUrl,
          hasPart: ssr.schemaParts,
          provider: { "@type": "Organization", name: "IELTS Mockpoint", url: "https://ieltsmockpoint.com/" }
        } : undefined
      };
    } else {
      seo = { canonical: isGT ? "https://ieltsmockpoint.com/cambridge-gt-reading" : "https://ieltsmockpoint.com/cambridge-reading" };
    }
    return sendTestHtmlWithSeo(
      res,
      path.join(__dirname, "views", "cambridgetest", "reading-practice-v2.html"),
      seo
    );
  });

  app.get("/api/cambridge-reading-v2/:book/:testNo", async (req, res) => {
    try {
      const bookParam = String(req.params.book || "").trim();
      const testNo = Number(req.params.testNo);
      const isGT = req.query.type === 'gt' || req.query.mode === 'gt' || bookParam.toLowerCase().includes('gt');
      const bookNum = Number(bookParam.replace(/\D/g, '')) || 21;
      const cacheKey = `cr_v2_${bookParam}_${testNo}_${isGT ? 'gt' : 'ac'}`;
      res.set("Cache-Control", "public, max-age=0, must-revalidate");
      const cached = getCachedTestData(cacheKey);
      if (cached) return res.json({ success: true, data: cached });

      const db = mongoose.connection.db;
      let query;
      if (isGT) {
        query = {
          $or: [
            { book: `gt-${bookNum}`, testNo },
            { book: `gt${bookNum}`, testNo },
            { book: `GT-${bookNum}`, testNo },
            { book: bookParam, testNo },
            { book: bookNum, testNo, testType: "GT" },
            { book: bookNum, testNo, isGeneralTraining: true },
            { bookNumber: bookNum, testNumber: testNo, testType: "GT" }
          ]
        };
      } else {
        query = {
          $or: [
            { book: bookNum, testNo, testType: { $ne: "GT" } },
            { book: String(bookNum), testNo: String(testNo), testType: { $ne: "GT" } },
            { bookNumber: bookNum, testNumber: testNo, testType: { $ne: "GT" } }
          ]
        };
      }

      const test = await db.collection("cambridge_reading_v2").findOne(query);

      if (!test) {
        return res.status(404).json({ success: false, message: "Test not found in cambridge_reading_v2" });
      }
      setCachedTestData(cacheKey, test);
      res.json({ success: true, data: test });
    } catch (err) {
      console.error("cambridge_reading_v2 fetch error:", err);
      res.status(500).json({ success: false, message: err.message });
    }
  });
  // ▼▼▼ NOTUN: writing test data API ▼▼▼
  app.get("/api/cambridge-writing-test-data/:book/:testNo", async (req, res) => {
    try {
      const bookParam = String(req.params.book || "").trim();
      const testNo = Number(req.params.testNo);
      const isGT = req.query.track === 'gt' || req.query.type === 'gt' || req.query.mode === 'gt' || bookParam.toLowerCase().includes('gt');
      const book = Number(bookParam.replace(/\D/g, '')) || 21;
      const cacheKey = `cw_${bookParam}_${testNo}_${isGT ? 'gt' : 'ac'}`;
      res.set("Cache-Control", "public, max-age=0, must-revalidate");
      const cached = getCachedTestData(cacheKey);
      if (cached) return res.json({ success: true, data: cached });

      const Model =
        mongoose.models.CambridgeWriting ||
        mongoose.model("CambridgeWriting", new mongoose.Schema({}, { strict: false }));

      let query;
      if (isGT) {
        query = {
          $or: [
            { book: `gt-${book}`, testNo },
            { book: `gt${book}`, testNo },
            { book: bookParam, testNo },
            { book, testNo, testType: "GT" },
            { bookNumber: book, testNumber: testNo, testType: "GT" }
          ]
        };
      } else {
        query = {
          $or: [
            { book, testNo, testType: { $ne: "GT" } },
            { bookNumber: book, testNumber: testNo, testType: { $ne: "GT" } }
          ]
        };
      }

      const test = await Model.findOne(query).lean();

      if (!test) {
        return res.status(404).json({ success: false, message: "Test not found" });
      }
      setCachedTestData(cacheKey, test);
      res.json({ success: true, data: test });
    } catch (err) {
      console.error("Writing test data error:", err);
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // =========================================================================
  // 1. PRACTICE BY QUESTION TYPE SAVE POST APIS (WITH UPSERT & SCHEMA FLEXIBILITY)
  // =========================================================================
  app.post("/api/practice-questions", requireAdminSession, async (req, res) => {
    try {
      const payload = req.body;
      const ReadingModel = typeof readingPractice !== "undefined"
        ? readingPractice
        : mongoose.model("Reading-Practice", new mongoose.Schema({}, { strict: false }), "reading-practices");

      const query = (payload.pracNumber && payload.type) 
        ? { pracNumber: payload.pracNumber, type: payload.type }
        : { _id: payload._id || new mongoose.Types.ObjectId() };

      const result = await ReadingModel.findOneAndUpdate(query, payload, {
        new: true,
        upsert: true
      });
      const totalCount = await ReadingModel.countDocuments();

      return res.status(200).json({
        success: true,
        message: "Reading set saved successfully!",
        id: result._id,
        totalCount: totalCount
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  });

  app.post("/api/listening-practice-questions", requireAdminSession, async (req, res) => {
    try {
      const payload = req.body;
      const ListeningModel = typeof listeningPractice !== "undefined"
        ? listeningPractice
        : mongoose.model("Listening-Practice", new mongoose.Schema({}, { strict: false }), "listening-practices");

      const query = (payload.pracNumber && payload.type)
        ? { pracNumber: payload.pracNumber, type: payload.type }
        : { _id: payload._id || new mongoose.Types.ObjectId() };

      const result = await ListeningModel.findOneAndUpdate(query, payload, {
        new: true,
        upsert: true
      });
      const totalCount = await ListeningModel.countDocuments();

      return res.status(200).json({
        success: true,
        message: "Listening practice set saved successfully!",
        id: result._id,
        totalCount: totalCount
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  });

  app.post("/api/writing-practice-questions", requireAdminSession, async (req, res) => {
    try {
      const WritingModel = typeof writingPractice !== "undefined"
        ? writingPractice
        : mongoose.model("Writing-Practice", new mongoose.Schema({}, { strict: false }), "writing-practices");

      const docData = { ...req.body };
      if (
        docData.pracNumber &&
        !isNaN(docData.pracNumber) &&
        !String(docData.pracNumber).toLowerCase().startsWith("practice-") &&
        !String(docData.pracNumber).toLowerCase().startsWith("set-")
      ) {
        docData.pracNumber = `Set-${docData.pracNumber}`;
      }

      const query = (docData.pracNumber && docData.type)
        ? { pracNumber: docData.pracNumber, type: docData.type }
        : { _id: docData._id || new mongoose.Types.ObjectId() };

      const result = await WritingModel.findOneAndUpdate(query, docData, {
        new: true,
        upsert: true
      });
      const totalCount = await WritingModel.countDocuments();

      return res.status(200).json({
        success: true,
        message: "Writing practice set saved successfully!",
        id: result._id,
        totalCount: totalCount
      });
    } catch (error) {
      console.error("Writing save error:", error);
      return res.status(500).json({ success: false, message: error.message });
    }
    
  });

//   /// =========================================================================
// // CAMBRIDGE TEST SAVE APIS (LISTENING & READING)
// // =========================================================================
// app.post(["/api/save-cambridge-listening", "/admin/api/cambridge-listening/save"], async (req, res) => {
//   try {
//     const payload = req.body;
//     console.log("--> Receiving Save Request:", payload.book, payload.testNo);

//     const book = Number(payload.book || payload.bookNumber);
//     const testNo = Number(payload.testNo || payload.testNumber);

//     if (!book || !testNo) {
//       return res.status(400).json({ success: false, message: "Book and Test Number are required" });
//     }

//     let Model;
//     if (mongoose.models.CambridgeListening) {
//       Model = mongoose.models.CambridgeListening;
//     } else {
//       Model = mongoose.model("CambridgeListening", new mongoose.Schema({}, { strict: false }));
//     }

//     const result = await Model.findOneAndUpdate(
//       { $or: [{ book, testNo }, { bookNumber: book, testNumber: testNo }] },
//       { 
//         $set: {
//           book,
//           testNo,
//           bookNumber: book,
//           testNumber: testNo,
//           audioUrl: (payload.audioUrl || "").trim(),
//           questions: payload.questions || [],
//           instructions: payload.instructions || [],
//           answers: payload.answers || {}
//         } 
//       },
//       { new: true, upsert: true, strict: false }
//     );

//     console.log(`--> Save Success: Cambridge ${book} Test ${testNo}`);
//     return res.status(200).json({ success: true, message: `Cambridge ${book} Test ${testNo} saved successfully!` });
//   } catch (err) {
//     console.error("--> Save Error:", err);
//     return res.status(500).json({ success: false, message: err.message });
//   }
// });


// =========================================================================
// CAMBRIDGE LISTENING V2 LOAD & SAVE APIS
// =========================================================================
app.get("/admin/api/cambridge-listening/load/:book/:testNo", requireAdminSession, async (req, res) => {
  try {
    const bookParam = String(req.params.book || "").trim();
    const testNo = Number(req.params.testNo);
    const bookNum = Number(bookParam.replace(/\D/g, ""));
    if (!bookNum || !testNo) {
      return res.status(400).json({ success: false, message: "Valid Book and Test Number are required" });
    }
    const db = mongoose.connection.db;
    const doc = await db.collection("cambridge_listening_v2").findOne({
      $or: [
        { book: bookNum, testNo },
        { book: String(bookNum), testNo: String(testNo) },
        { bookNumber: bookNum, testNumber: testNo }
      ]
    });
    if (!doc) {
      return res.status(404).json({ success: false, message: "Test not found in cambridge_listening_v2" });
    }
    return res.json({ success: true, data: doc });
  } catch (err) {
    console.error("--> Load Listening V2 Error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.post(["/api/save-cambridge-listening", "/admin/api/cambridge-listening/save"], requireAdminSession, async (req, res) => {
  try {
    const payload = req.body || {};
    const book = Number(String(payload.book || payload.bookNumber || "").replace(/\D/g, ""));
    const testNo = Number(payload.testNo || payload.testNumber);

    if (!book || !testNo) {
      return res.status(400).json({ success: false, message: "Book and Test Number are required" });
    }

    const partAudios = payload.partAudios && typeof payload.partAudios === "object" ? payload.partAudios : {};
    const audioUrl = String(payload.audioUrl || partAudios["1"] || "").trim();
    const updateDoc = {
      book,
      testNo,
      title: String(payload.title || `Cambridge IELTS ${book} Listening Test ${testNo}`).trim(),
      audioUrl,
      partAudios,
      transcripts: payload.transcripts && typeof payload.transcripts === "object" ? payload.transcripts : {},
      questionGroups: Array.isArray(payload.questionGroups) ? payload.questionGroups : [],
      answers: payload.answers && typeof payload.answers === "object" ? payload.answers : {},
      explanations: payload.explanations && typeof payload.explanations === "object" ? payload.explanations : {},
      traps: payload.traps && typeof payload.traps === "object" ? payload.traps : {},
      evidencePhrases: payload.evidencePhrases && typeof payload.evidencePhrases === "object" ? payload.evidencePhrases : {},
      isPublished: payload.isPublished !== false,
      updatedAt: new Date()
    };

    const db = mongoose.connection.db;
    await db.collection("cambridge_listening_v2").updateOne(
      {
        $or: [
          { book, testNo },
          { book: String(book), testNo: String(testNo) }
        ]
      },
      { $set: updateDoc },
      { upsert: true }
    );
    clearCachedTestData("cl_v2_");

    return res.status(200).json({
      success: true,
      message: `Cambridge Listening V2 (Book ${book}, Test ${testNo}) saved to cambridge_listening_v2!`
    });
  } catch (err) {
    console.error("--> Save Listening V2 Error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
});
// Cambridge Writing Load & Save Routes (cambridgewritings)
app.get("/admin/api/cambridge-writing/load/:book/:testNo", requireAdminSession, async (req, res) => {
  try {
    const bookParam = String(req.params.book || "").trim();
    const testNo = Number(req.params.testNo);
    const isGT = req.query.track === "gt" || bookParam.toLowerCase().includes("gt");
    const bookNum = Number(bookParam.replace(/\D/g, ""));
    if (!bookNum || !testNo) {
      return res.status(400).json({ success: false, message: "Valid Book and Test Number are required" });
    }
    const db = mongoose.connection.db;
    const query = isGT
      ? {
          $or: [
            { book: `gt-${bookNum}`, testNo },
            { book: `gt${bookNum}`, testNo },
            { book: bookParam, testNo },
            { book: bookNum, testNo, testType: "GT" },
            { bookNumber: bookNum, testNumber: testNo, testType: "GT" }
          ]
        }
      : {
          $or: [
            { book: bookNum, testNo, testType: { $ne: "GT" } },
            { bookNumber: bookNum, testNumber: testNo, testType: { $ne: "GT" } }
          ]
        };
    const doc = await db.collection("cambridgewritings").findOne(query);
    if (!doc) {
      return res.status(404).json({ success: false, message: "Test not found in cambridgewritings" });
    }
    return res.json({ success: true, data: doc });
  } catch (err) {
    console.error("--> Load Writing Error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.post(["/api/cambridge-writing/save", "/admin/api/cambridge-writing/save"], requireAdminSession, async (req, res) => {
  try {
    const payload = req.body || {};
    const rawBook = String(payload.book || payload.bookNumber || "").trim();
    const isGT = payload.testType === "GT" || payload.track === "gt" || payload.isGeneralTraining === true || rawBook.toLowerCase().includes("gt");
    const bookNum = Number(rawBook.replace(/\D/g, ""));
    const testNo = Number(payload.testNo || payload.testNumber);

    if (!bookNum || !testNo) {
      return res.status(400).json({ success: false, message: "Book and Test Number are required" });
    }

    const storedBook = isGT ? `gt-${bookNum}` : bookNum;
    const title = String(payload.title || `Cambridge ${bookNum} Test ${testNo} ${isGT ? "General Training" : "Academic"} Writing`).trim();

    let writingObj = payload.writing;
    if (!writingObj || !Array.isArray(writingObj.questions)) {
      const t1 = payload.task1 || {};
      const t2 = payload.task2 || {};
      const imgs1 = Array.isArray(t1.image) ? t1.image : (t1.imageUrl ? [t1.imageUrl] : []);
      writingObj = {
        title,
        questions: [
          { part: 1, question: String(t1.question || t1.prompt || "").trim(), image: imgs1.filter(Boolean) },
          { part: 2, question: String(t2.question || t2.prompt || "").trim(), image: [] }
        ]
      };
      if (payload.sampleAnswers) writingObj.sampleAnswers = payload.sampleAnswers;
    }

    const updateDoc = {
      book: storedBook,
      bookNumber: bookNum,
      testNo,
      testNumber: testNo,
      testType: isGT ? "GT" : "Academic",
      isGeneralTraining: isGT,
      isPublished: payload.isPublished !== false,
      title,
      writing: writingObj,
      updatedAt: new Date()
    };

    const db = mongoose.connection.db;
    const query = isGT
      ? {
          $or: [
            { book: `gt-${bookNum}`, testNo },
            { book: `gt${bookNum}`, testNo },
            { book: bookNum, testNo, testType: "GT" }
          ]
        }
      : {
          $or: [
            { book: bookNum, testNo, testType: { $ne: "GT" } },
            { bookNumber: bookNum, testNumber: testNo, testType: { $ne: "GT" } }
          ]
        };

    await db.collection("cambridgewritings").updateOne(query, { $set: updateDoc }, { upsert: true });
    clearCachedTestData("cw_");

    return res.status(200).json({
      success: true,
      message: `Cambridge Writing (${isGT ? "GT " : ""}Book ${bookNum}, Test ${testNo}) saved to cambridgewritings!`
    });
  } catch (err) {
    console.error("--> Save Writing Error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Reading V2 Load Route (Admin Builder)
app.get("/admin/api/cambridge-reading/load/:book/:testNo", requireAdminSession, async (req, res) => {
  try {
    const bookParam = String(req.params.book || "").trim();
    const testNo = Number(req.params.testNo);
    const isGT = req.query.track === "gt" || bookParam.toLowerCase().includes("gt");
    const bookNum = Number(bookParam.replace(/\D/g, ""));
    if (!bookNum || !testNo) {
      return res.status(400).json({ success: false, message: "Valid Book and Test Number are required" });
    }
    const db = mongoose.connection.db;
    const query = isGT
      ? {
          $or: [
            { book: `gt-${bookNum}`, testNo },
            { book: `gt${bookNum}`, testNo },
            { book: `GT-${bookNum}`, testNo },
            { book: bookParam, testNo },
            { book: bookNum, testNo, testType: "GT" },
            { bookNumber: bookNum, testNumber: testNo, testType: "GT" }
          ]
        }
      : {
          $or: [
            { book: bookNum, testNo, testType: { $ne: "GT" } },
            { book: String(bookNum), testNo: String(testNo), testType: { $ne: "GT" } },
            { bookNumber: bookNum, testNumber: testNo, testType: { $ne: "GT" } }
          ]
        };
    const doc = await db.collection("cambridge_reading_v2").findOne(query);
    if (!doc) {
      return res.status(404).json({ success: false, message: "Test not found in cambridge_reading_v2" });
    }
    return res.json({ success: true, data: doc });
  } catch (err) {
    console.error("--> Load Reading V2 Error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Reading V2 Save Route (Saves directly to live cambridge_reading_v2)
app.post(["/api/save-cambridge-reading", "/admin/api/cambridge-reading/save"], requireAdminSession, async (req, res) => {
  try {
    const payload = req.body || {};
    const rawBook = String(payload.book || payload.bookNumber || "").trim();
    const isGT = payload.testType === "GT" || payload.track === "gt" || rawBook.toLowerCase().includes("gt");
    const bookNum = Number(rawBook.replace(/\D/g, ""));
    const testNo = Number(payload.testNo || payload.testNumber);

    if (!bookNum || !testNo) {
      return res.status(400).json({ success: false, message: "Book and Test Number are required" });
    }

    const storedBook = isGT ? `gt-${bookNum}` : bookNum;
    const normalizedAnswers = {};
    if (payload.answers && typeof payload.answers === "object") {
      for (const [k, v] of Object.entries(payload.answers)) {
        normalizedAnswers[String(k)] = Array.isArray(v) ? v : [String(v ?? "").trim()].filter(Boolean);
      }
    }

    const updateDoc = {
      book: storedBook,
      testNo,
      title: String(payload.title || `Cambridge ${isGT ? "GT " : ""}${bookNum} - Reading Test ${testNo}`).trim(),
      testType: isGT ? "GT" : "Academic",
      passages: Array.isArray(payload.passages) ? payload.passages : [],
      questionGroups: Array.isArray(payload.questionGroups) ? payload.questionGroups : [],
      answers: normalizedAnswers,
      answerExplanations: payload.answerExplanations && typeof payload.answerExplanations === "object" ? payload.answerExplanations : {},
      traps: payload.traps && typeof payload.traps === "object" ? payload.traps : {},
      evidenceHighlights: payload.evidenceHighlights && typeof payload.evidenceHighlights === "object" ? payload.evidenceHighlights : {},
      updatedAt: new Date()
    };

    const db = mongoose.connection.db;
    const query = isGT
      ? {
          $or: [
            { book: `gt-${bookNum}`, testNo },
            { book: `gt${bookNum}`, testNo },
            { book: `GT-${bookNum}`, testNo },
            { book: bookNum, testNo, testType: "GT" }
          ]
        }
      : {
          $or: [
            { book: bookNum, testNo, testType: { $ne: "GT" } },
            { book: String(bookNum), testNo: String(testNo), testType: { $ne: "GT" } }
          ]
        };

    await db.collection("cambridge_reading_v2").updateOne(query, { $set: updateDoc }, { upsert: true });
    clearCachedTestData("cr_v2_");

    return res.status(200).json({
      success: true,
      message: `Cambridge Reading V2 (${isGT ? "GT " : ""}Book ${bookNum}, Test ${testNo}) saved to cambridge_reading_v2!`
    });
  } catch (err) {
    console.error("--> Save Reading V2 Error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
});
  // =========================================================================
  // 3. BUILDER PAGES GET ROUTES (ALL 6 BUILDERS INCLUDED)
  // =========================================================================
  // (A) Question-Type Builders (HTML)
  app.get(["/reading-builder", "/admin/reading-builder"], (req, res) => {
    res.sendFile(path.join(__dirname, "views", "admin", "questiontype-reading-builder.html"));
  });

  app.get(["/listening-builder", "/admin/listening-builder"], (req, res) => {
    res.sendFile(path.join(__dirname, "views", "admin", "questiontype-listening-builder.html"));
  });

  app.get(["/writing-builder", "/admin/writing-builder"], (req, res) => {
    res.sendFile(path.join(__dirname, "views", "admin", "questiontype-writing-builder.html"));
  });

  // (B) Cambridge Builders (EJS)
  app.get(["/cambridge-listening-builder", "/admin/cambridge-listening-builder"], (req, res) => {
    res.render("admin/cambridge-listening-builder");
  });

  app.get(["/cambridge-reading-builder", "/admin/cambridge-reading-builder"], (req, res) => {
    res.render("admin/cambridge-reading-builder");
  });

  app.get(["/cambridge-writing-builder", "/admin/cambridge-writing-builder"], (req, res) => {
    res.render("admin/cambridge-writing-builder");
  });

  // ==========================================
  // FULL MOCK BUILDER (test-questions) APIS
  // ==========================================
  app.get(["/full-mock-builder", "/admin/full-mock-builder"], (req, res) => {
    res.sendFile(path.join(__dirname, "views", "admin", "full-mock-builder.html"));
  });

  app.get("/admin/api/full-mock/list", requireAdminSession, async (req, res) => {
    try {
      const db = mongoose.connection.db;
      const docs = await db.collection("test-questions").find({}, {
        projection: { mockNumber: 1, plan: 1, track: 1, "listening.answers": 1, "reading.answers": 1, "writing.questions": 1 }
      }).sort({ mockNumber: 1 }).toArray();
      const items = docs.map(d => ({
        mockNumber: d.mockNumber,
        plan: d.plan || "free",
        track: d.track || "Academic",
        lAns: Object.keys(d.listening?.answers || {}).length,
        rAns: Object.keys(d.reading?.answers || {}).length,
        wCount: (d.writing?.questions || []).length
      }));
      return res.json({ success: true, items });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  app.get("/admin/api/full-mock/load/:mockNumber", requireAdminSession, async (req, res) => {
    try {
      const mockNumber = String(req.params.mockNumber || "").trim();
      if (!mockNumber) return res.status(400).json({ success: false, message: "mockNumber is required" });
      const db = mongoose.connection.db;
      const doc = await db.collection("test-questions").findOne({ mockNumber });
      if (!doc) return res.status(404).json({ success: false, message: `Mock "${mockNumber}" not found in test-questions` });
      return res.json({ success: true, data: doc });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  app.post("/admin/api/full-mock/save", requireAdminSession, async (req, res) => {
    try {
      const payload = req.body || {};
      const mockNumber = String(payload.mockNumber || "").trim();
      if (!mockNumber) return res.status(400).json({ success: false, message: "mockNumber is required" });

      const updateDoc = {
        mockNumber,
        plan: String(payload.plan || "free").trim(),
        track: String(payload.track || "Academic").trim(),
        listening: payload.listening && typeof payload.listening === "object" ? payload.listening : { partAudios: {}, questions: [], instructions: [], answers: {} },
        reading: payload.reading && typeof payload.reading === "object" ? payload.reading : { passages: [], questions: [], instructions: [], answers: {} },
        writing: payload.writing && typeof payload.writing === "object" ? payload.writing : { questions: [] },
        updatedAt: new Date()
      };

      const db = mongoose.connection.db;
      await db.collection("test-questions").updateOne(
        { mockNumber },
        { $set: updateDoc },
        { upsert: true }
      );
      clearCachedTestData();

      return res.json({
        success: true,
        message: `Full Mock "${mockNumber}" saved to test-questions!`
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // ==========================================
  // PRACTICE HUB SETS COUNTS API
  // ==========================================
  app.get("/api/practice-sets", async (req, res) => {
    try {
      const result = { reading: {}, listening: {}, writing: {} };

      const readingDocs = await readingPractice.find({}, "type pracNumber").lean();
      readingDocs.forEach((doc) => {
        if (doc.type && doc.pracNumber) {
          if (!result.reading[doc.type]) result.reading[doc.type] = new Set();
          const num = parseInt(String(doc.pracNumber).replace(/\D/g, ""), 10);
          if (num) result.reading[doc.type].add(num);
        }
      });

      const ListeningModel = typeof listeningPractice !== "undefined"
        ? listeningPractice
        : mongoose.model("Listening-Practice", new mongoose.Schema({}, { strict: false }), "listening-practices");

      if (ListeningModel && ListeningModel.find) {
        const listeningDocs = await ListeningModel.find({}, "type pracNumber").lean();
        listeningDocs.forEach((doc) => {
          if (doc.type && doc.pracNumber) {
            if (!result.listening[doc.type]) result.listening[doc.type] = new Set();
            const num = parseInt(String(doc.pracNumber).replace(/\D/g, ""), 10);
            if (num) result.listening[doc.type].add(num);
          }
        });
      }

      const WritingModel = typeof writingPractice !== "undefined"
        ? writingPractice
        : mongoose.model("Writing-Practice", new mongoose.Schema({}, { strict: false }), "writing-practices");

      if (WritingModel && WritingModel.find) {
        const writingDocs = await WritingModel.find({}, "type pracNumber").lean();
        writingDocs.forEach((doc) => {
          if (doc.type && doc.pracNumber) {
            const slugKey = String(doc.type).trim().replace(/\s+/g, "-");
            if (!result.writing[slugKey]) result.writing[slugKey] = new Set();
            if (!result.writing[doc.type]) result.writing[doc.type] = new Set();

            const num = parseInt(String(doc.pracNumber).replace(/\D/g, ""), 10);
            if (num) {
              result.writing[slugKey].add(num);
              result.writing[doc.type].add(num);
            }
          }
        });
      }

      const formattedResult = { reading: {}, listening: {}, writing: {} };
      ["reading", "listening", "writing"].forEach((mod) => {
        for (const t in result[mod]) {
          formattedResult[mod][t] = Array.from(result[mod][t]).sort((a, b) => a - b);
        }
      });

      res.json(formattedResult);
    } catch (err) {
      console.error("Error generating practice sets:", err);
      res.status(500).json({ error: "Failed to fetch practice sets" });
    }
  });

  // ==========================================
  // ==========================================
  // READING QUESTION-TYPE EXERCISES API & PAGE (POWERED BY CAMBRIDGE V2 & PRACTICE BANK)
  // ==========================================
  const { normalizePracticeReadingDoc } = require("./services/practiceReadingNormalizer");

  app.get("/api/reading-practice-v2/:type/:setNumber", async (req, res) => {
    try {
      const typeParam = req.params.type;
      const setParam = Number(req.params.setNumber) || 1;
      const cacheKey = `rp_v2_${encodeURIComponent(typeParam)}_${setParam}`;
      res.set("Cache-Control", "public, max-age=0, must-revalidate");
      const cached = getCachedTestData(cacheKey);
      if (cached) return res.json({ success: true, data: cached });

      const db = mongoose.connection.db;
      const col = db.collection("reading-practices");

      const allTypes = await col.distinct("type");
      let matchedType = allTypes.find(t => t.toLowerCase().replace(/[-_]+/g, ' ') === typeParam.toLowerCase().replace(/[-_]+/g, ' '));
      if (!matchedType) {
        matchedType = allTypes.find(t => t.toLowerCase().includes(typeParam.toLowerCase()) || typeParam.toLowerCase().includes(t.toLowerCase()));
      }
      if (!matchedType) matchedType = typeParam;

      const doc = await col.findOne({
        type: matchedType,
        pracNumber: `Practice-${setParam}`
      });

      if (!doc) {
        return res.status(404).json({ success: false, message: `Practice test not found for ${matchedType} Set ${setParam}` });
      }

      const normalized = normalizePracticeReadingDoc(doc);
      setCachedTestData(cacheKey, normalized);
      res.json({ success: true, data: normalized });
    } catch (err) {
      console.error("reading-practice-v2 fetch error:", err);
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // In-memory cache for fast, instant loading of reading exercises
  let cachedExerciseIndex = null;
  let cachedExerciseTime = 0;
  const EXERCISE_CACHE_TTL = 20 * 60 * 1000; // 20 mins

  app.get("/api/reading-exercises", async (req, res) => {
    try {
      res.set("Cache-Control", "public, max-age=0, must-revalidate");
      const typeParam = req.query.type || "Summary Completion";
      const sourceFilter = (req.query.source || "all").toLowerCase(); // 'all', 'cambridge', 'practice_bank'
      const normalizedKey = typeParam.toLowerCase().trim().replace(/[-_]+/g, ' ');

      const now = Date.now();
      let categoryMap = {};
      let allCounts = {
        'Summary Completion': 0,
        'True-False-NotGiven': 0,
        'Yes-No-NotGiven': 0,
        'Matching-Headings': 0,
        'Note-Completion': 0,
        'Multiple Choice': 0,
        'Multiple Choice (Two Choices)': 0,
        'Matching Information': 0,
        'Sentence Completion': 0,
        'Matching Features': 0,
        'Table-Completion': 0
      };

      if (cachedExerciseIndex && (now - cachedExerciseTime < EXERCISE_CACHE_TTL)) {
        categoryMap = cachedExerciseIndex.categoryMap;
        allCounts = cachedExerciseIndex.allCounts;
      } else {
        const db = mongoose.connection.db;
        const colV2 = db.collection("cambridge_reading_v2");
        const colBank = db.collection("reading-practices");

        // High-speed light projection: only load metadata needed for exercise listing
        const [allCambridgeTests, allBankDocs] = await Promise.all([
          colV2.find({}, {
            projection: {
              book: 1,
              testNo: 1,
              isGT: 1,
              "passages.passageNumber": 1,
              "passages.title": 1,
              "questionGroups.part": 1,
              "questionGroups.passage": 1,
              "questionGroups.groupNumber": 1,
              "questionGroups.type": 1,
              "questionGroups.instruction": 1,
              "questionGroups.title": 1,
              "questionGroups.questionIds": 1,
              "questionGroups.ids": 1,
              "questionGroups.items": 1,
              "questionGroups.features": 1,
              "questionGroups.statements": 1,
              "questionGroups.sentences": 1,
              "questionGroups.tableData": 1
            }
          }).sort({ book: -1, testNo: 1 }).toArray(),
          colBank.find({}, {
            projection: {
              type: 1,
              pracNumber: 1,
              "reading.passages.title": 1,
              "reading.questions.id": 1
            }
          }).sort({ pracNumber: 1 }).toArray()
        ]);

      function getGroupTypeCategory(g) {
        const t = String(g.type || '').toLowerCase();
        const inst = String(g.instruction || '').toLowerCase();
        const title = String(g.title || '').toLowerCase();

        if (t.includes('summary') || inst.includes('summary') || title.includes('summary')) return 'Summary Completion';
        if (t.includes('true-false') || (inst.includes('true') && inst.includes('false'))) return 'True-False-NotGiven';
        if (t.includes('yes-no') || (inst.includes('yes') && inst.includes('no'))) return 'Yes-No-NotGiven';
        if (t.includes('heading') || inst.includes('heading') || title.includes('heading')) return 'Matching-Headings';
        if (t.includes('note') || inst.includes('notes') || title.includes('notes')) return 'Note-Completion';
        if (t.includes('table') || inst.includes('table')) return 'Table-Completion';
        if (t.includes('flow') || inst.includes('flow')) return 'Flow-Chart-Completion';
        if (t.includes('short') || inst.includes('answer the questions')) return 'Short-Answer Questions';
        if (t.includes('sentence-ending') || inst.includes('sentence ending')) return 'Matching Sentence Endings';
        if (t.includes('sentence') || inst.includes('sentence')) return 'Sentence Completion';
        if (t.includes('name') || t.includes('feature') || inst.includes('people') || inst.includes('researcher')) return 'Matching Features';
        if (t.includes('matrix') || t.includes('info') || inst.includes('information')) return 'Matching Information';
        if (t.includes('two-choice') || inst.includes('two')) return 'Multiple Choice (Two Choices)';
        if (t.includes('mcq') || t.includes('choice') || inst.includes('choose the correct letter')) return 'Multiple Choice';
        return 'Other';
      }

      function getGroupQIds(g) {
        if (Array.isArray(g.questionIds) && g.questionIds.length) return g.questionIds.map(Number);
        if (Array.isArray(g.ids) && g.ids.length) return g.ids.map(Number);
        const ids = [];
        if (g.items) {
          g.items.forEach(it => {
            if (Array.isArray(it.ids)) it.ids.forEach(id => ids.push(Number(id)));
            else if (it.id || it.questionNumber) ids.push(Number(it.id || it.questionNumber));
          });
        }
        if (g.features) {
          g.features.forEach(f => {
            if (f.id || f.questionNumber) ids.push(Number(f.id || f.questionNumber));
          });
        }
        if (g.statements) {
          g.statements.forEach(st => {
            if (st.id || st.questionNumber) ids.push(Number(st.id || st.questionNumber));
          });
        }
        if (g.sentences) {
          g.sentences.forEach(s => {
            const matches = String(s).match(/\[(?:blank|drop):(\d+)\]/g) || [];
            matches.forEach(m => ids.push(Number(m.replace(/\D/g, ''))));
          });
        }
        if (g.paragraphs) {
          g.paragraphs.forEach(s => {
            const matches = String(s).match(/\[(?:blank|drop):(\d+)\]/g) || [];
            matches.forEach(m => ids.push(Number(m.replace(/\D/g, ''))));
          });
        }
        if (g.steps) {
          g.steps.forEach(s => {
            const matches = String(s).match(/\[(?:blank|drop):(\d+)\]/g) || [];
            matches.forEach(m => ids.push(Number(m.replace(/\D/g, ''))));
          });
        }
        if (g.sections) {
          g.sections.forEach(sec => (sec.points || []).forEach(p => {
            const matches = String(p).match(/\[(?:blank|drop):(\d+)\]/g) || [];
            matches.forEach(m => ids.push(Number(m.replace(/\D/g, ''))));
          }));
        }
        if (g.tableData) {
          const matches = JSON.stringify(g.tableData).match(/\[(?:blank|drop):(\d+)\]/g) || [];
          matches.forEach(m => ids.push(Number(m.replace(/\D/g, ''))));
        }
        return Array.from(new Set(ids.filter(x => x > 0))).sort((a, b) => a - b);
      }

      // 1. Process Cambridge Tests
      allCambridgeTests.forEach(doc => {
        (doc.questionGroups || []).forEach(g => {
          const cat = getGroupTypeCategory(g);
          const qIds = getGroupQIds(g);
          if (!qIds.length) return;

          allCounts[cat] = (allCounts[cat] || 0) + 1;

          const pNum = Number(g.part) || Number(g.passage) || (qIds[0] <= 13 ? 1 : (qIds[0] <= 26 ? 2 : 3));
          const p = (doc.passages || [])[pNum - 1] || {};
          const passageTitle = p.title || `Reading Passage ${pNum}`;

          if (!categoryMap[cat]) categoryMap[cat] = [];
          const exNum = categoryMap[cat].length + 1;
          const isRecentActual = Number(doc.book) >= 2000 || String(doc.book || "").toLowerCase() === "2026";
          const isGT = !isRecentActual && (doc.isGT || String(doc.book || "").toLowerCase().includes("gt"));
          const gtBookNum = doc.bookNumber || String(doc.book || "").replace(/\D/g, "") || "21";
          const sourceType = isRecentActual ? "recent_actual" : (isGT ? "cambridge_gt" : "cambridge");
          const sourceLabel = isRecentActual ? "Recent Actual" : (isGT ? "Cambridge GT" : "Cambridge Official");
          const sourceText = isRecentActual
            ? `from Recent Actual Reading Test ${doc.testNo}`
            : (isGT
              ? `from Cambridge IELTS ${gtBookNum} General Training Reading Test ${doc.testNo}`
              : `from Cambridge IELTS ${doc.book} Academic Reading Test ${doc.testNo}`);
          const badgeText = isRecentActual
            ? `RECENT ACTUAL • TEST ${doc.testNo}`
            : (isGT
              ? `CAMBRIDGE ${gtBookNum} (GT) • TEST ${doc.testNo}`
              : `CAMBRIDGE ${doc.book} • TEST ${doc.testNo}`);
          const link = `/cambridge-reading-v2?book=${doc.book}&test=${doc.testNo}&section=${qIds[0]}-${qIds[qIds.length - 1]}${isGT ? '&type=gt' : ''}`;

          categoryMap[cat].push({
            exerciseNumber: exNum,
            sourceType,
            sourceLabel,
            isGT: isGT,
            badgeText,
            title: `Exercise ${exNum}`,
            book: doc.book,
            testNo: doc.testNo,
            passageNum: pNum,
            passageTitle,
            source: sourceText,
            qRange: `Questions ${qIds[0]}-${qIds[qIds.length - 1]}`,
            questionsCount: qIds.length,
            link
          });
        });
      });

      // 2. Process Practice Bank Tests
      function mapBankTypeToCategory(bankType) {
        const s = String(bankType || '').toLowerCase().replace(/[-_]+/g, ' ');
        if (s.includes('summary')) return 'Summary Completion';
        if (s.includes('true') || s.includes('not given')) return 'True-False-NotGiven';
        if (s.includes('heading')) return 'Matching-Headings';
        if (s.includes('note')) return 'Note-Completion';
        if (s.includes('sentence')) return 'Sentence Completion';
        if (s.includes('feature')) return 'Matching Features';
        if (s.includes('information')) return 'Matching Information';
        if (s.includes('choice') || s.includes('mcq')) return 'Multiple Choice';
        return bankType;
      }

      // Sort practice bank by number
      allBankDocs.sort((a, b) => {
        const na = Number(String(a.pracNumber || '').replace(/\D/g, '')) || 0;
        const nb = Number(String(b.pracNumber || '').replace(/\D/g, '')) || 0;
        return na - nb;
      });

      allBankDocs.forEach(doc => {
        const cat = mapBankTypeToCategory(doc.type);
        allCounts[cat] = (allCounts[cat] || 0) + 1;

        const setNum = Number(String(doc.pracNumber || '').replace(/\D/g, '')) || 1;
        const r = doc.reading || {};
        const p0 = (r.passages && r.passages[0]) || {};
        const passageTitle = p0.title || `${doc.type} Practice Passage`;
        const q0 = (r.questions && r.questions[0]) || {};
        const qIds = Array.isArray(q0.id) ? q0.id : (q0.id ? [q0.id] : [1, 2, 3, 4, 5]);
        const qCount = qIds.length || 5;

        if (!categoryMap[cat]) categoryMap[cat] = [];
        const exNum = categoryMap[cat].length + 1;
        categoryMap[cat].push({
          exerciseNumber: exNum,
          sourceType: "practice_bank",
          sourceLabel: "Practice Bank (Academic)",
          badgeText: `PRACTICE BANK (ACADEMIC) • SET ${setNum}`,
          title: `Practice Set ${setNum}`,
          setNumber: setNum,
          passageNum: 1,
          passageTitle,
          source: `from IELTS Mockpoint Academic Practice Bank`,
          qRange: `Questions 1-${qCount}`,
          questionsCount: qCount,
          link: `/cambridge-reading-v2?practice=bank&type=${encodeURIComponent(doc.type)}&set=${setNum}`
        });
      });

      // Save into cache for instant response
      cachedExerciseIndex = { categoryMap, allCounts };
      cachedExerciseTime = now;
    }

      // Match requested category
      let matchedCat = Object.keys(categoryMap).find(k => k.toLowerCase().replace(/[-_]+/g, ' ') === normalizedKey);
      if (!matchedCat) {
        matchedCat = Object.keys(categoryMap).find(k => k.toLowerCase().includes(normalizedKey) || normalizedKey.includes(k.toLowerCase()));
      }
      if (!matchedCat) matchedCat = 'Summary Completion';

      let exercises = categoryMap[matchedCat] || [];
      const cambridgeCount = exercises.filter(x => x.sourceType === "cambridge" || x.sourceType === "cambridge_gt").length;
      const recentCount = exercises.filter(x => x.sourceType === "recent_actual").length;
      const bankCount = exercises.filter(x => x.sourceType === "practice_bank").length;

      // Apply source filter if specified
      if (sourceFilter === "cambridge") {
        exercises = exercises.filter(x => x.sourceType === "cambridge" || x.sourceType === "cambridge_gt");
      } else if (sourceFilter === "cambridge_academic") {
        exercises = exercises.filter(x => x.sourceType === "cambridge");
      } else if (sourceFilter === "cambridge_gt" || sourceFilter === "gt") {
        exercises = exercises.filter(x => x.sourceType === "cambridge_gt" || x.isGT);
      } else if (sourceFilter === "recent_actual") {
        exercises = exercises.filter(x => x.sourceType === "recent_actual");
      } else if (sourceFilter === "bank" || sourceFilter === "practice_bank") {
        exercises = exercises.filter(x => x.sourceType === "practice_bank");
      }

      res.json({
        success: true,
        type: matchedCat,
        typeName: matchedCat,
        totalExercises: exercises.length,
        cambridgeCount,
        recentCount,
        bankCount,
        categoryCounts: allCounts,
        exercises
      });
    } catch (err) {
      console.error("Error fetching Cambridge V2 reading exercises:", err);
      res.status(500).json({ error: "Failed to fetch reading exercises" });
    }
  });

  /**
   * Serves question-type exercise pages with dynamic per-type SEO title, description, and canonical URL.
   */
  function sendExercisePageWithSeo(req, res, fileName, skillLabel, routePath) {
    const rawType = String(req.query.type || "").trim();
    if (!rawType) {
      return res.sendFile(path.join(__dirname, "public", fileName));
    }
    const cleanLabel = rawType.replace(/-/g, " ").replace(/\s+/g, " ").trim();
    const canonical = `https://ieltsmockpoint.com${routePath}?type=${encodeURIComponent(rawType)}`;
    return sendTestHtmlWithSeo(res, path.join(__dirname, "public", fileName), {
      title: `IELTS ${cleanLabel} ${skillLabel} Practice | IELTS Mockpoint`,
      description: `Practise IELTS ${skillLabel} ${cleanLabel} questions free online with Cambridge & Recent 2026 exercises and instant scoring.`,
      canonical,
      h1: `IELTS ${cleanLabel} ${skillLabel} Practice Exercises`
    });
  }

  app.get(["/reading-exercises", "/reading-exercises.html"], (req, res) => {
    return sendExercisePageWithSeo(req, res, "reading-exercises.html", "Reading", "/reading-exercises");
  });

  // ==========================================
  // CAMBRIDGE & PRACTICE BANK LISTENING EXERCISES BY QUESTION TYPE
  // ==========================================
  let cachedListeningExerciseIndex = null;
  let cachedListeningExerciseTime = 0;

  app.get("/api/listening-exercises", async (req, res) => {
    try {
      res.set("Cache-Control", "public, max-age=0, must-revalidate");
      const typeParam = req.query.type || "Note-Completion";
      const sourceFilter = (req.query.source || "all").toLowerCase(); // 'all', 'cambridge', 'practice_bank'
      const normalizedKey = typeParam.toLowerCase().trim().replace(/[-_]+/g, ' ');

      const now = Date.now();
      let categoryMap = {};
      let allCounts = {
        'Note-Completion': 0,
        'Form-Completion': 0,
        'Table-Completion': 0,
        'Multiple Choice': 0,
        'Multiple Choice (Two Choices)': 0,
        'Matching': 0,
        'Map-Labelling': 0,
        'Flow-chart Completion': 0
      };

      if (cachedListeningExerciseIndex && (now - cachedListeningExerciseTime < EXERCISE_CACHE_TTL)) {
        categoryMap = cachedListeningExerciseIndex.categoryMap;
        allCounts = cachedListeningExerciseIndex.allCounts;
      } else {
        const db = mongoose.connection.db;
        const colV2 = db.collection("cambridge_listening_v2");
        const colBank = db.collection("listening-practices");

        const [allCambridgeTests, allBankDocs] = await Promise.all([
          colV2.find({}, {
            projection: {
              book: 1,
              testNo: 1,
              title: 1,
              "questionGroups.part": 1,
              "questionGroups.groupNumber": 1,
              "questionGroups.type": 1,
              "questionGroups.instruction": 1,
              "questionGroups.heading": 1,
              "questionGroups.title": 1,
              "questionGroups.imageUrl": 1,
              "questionGroups.mapImageUrl": 1,
              "questionGroups.questionIds": 1,
              "questionGroups.ids": 1,
              "questionGroups.questions": 1
            }
          }).sort({ book: -1, testNo: 1 }).toArray(),
          colBank.find({}, {
            projection: {
              type: 1,
              pracNumber: 1,
              "listening.questions": 1
            }
          }).sort({ pracNumber: 1 }).toArray()
        ]);

        function getCategory(g) {
          const t = String(g.type || '').toLowerCase();
          const inst = String(g.instruction || '').toLowerCase();
          const title = String(g.title || '').toLowerCase();
          const heading = String(g.heading || '').toLowerCase();
          const hasImg = !!(g.imageUrl || g.mapImageUrl);

          if ((hasImg || t.includes('map') || /\b(map|diagram|floor plan)\b/i.test(inst + ' ' + title + ' ' + heading) || inst.includes('complete the labels')) && !t.includes('table')) {
            return 'Map-Labelling';
          }
          if (t.includes('flow-chart') || t.includes('flowchart') || inst.includes('flow-chart') || inst.includes('flowchart')) {
            return 'Flow-chart Completion';
          }
          if (t.includes('two-choice') || t.includes('multiple-choice-multiple') || t.includes('multiple-choice-three') || /\bchoose (two|three)\b/i.test(inst)) {
            return 'Multiple Choice (Two Choices)';
          }
          if (t.includes('form') || /\bform\b/i.test(inst)) return 'Form-Completion';
          if (t.includes('table')) return 'Table-Completion';
          if (t.includes('matching')) return 'Matching';
          if (t.includes('mcq') || t.includes('multiple-choice') || t.includes('one-choice')) return 'Multiple Choice';
          return 'Note-Completion';
        }

        categoryMap = {
          'Note-Completion': [],
          'Form-Completion': [],
          'Table-Completion': [],
          'Multiple Choice': [],
          'Multiple Choice (Two Choices)': [],
          'Matching': [],
          'Map-Labelling': [],
          'Flow-chart Completion': []
        };

        allCambridgeTests.forEach(test => {
          const isRecentActual = Number(test.book) >= 2000;
          (test.questionGroups || []).forEach(g => {
            const cat = getCategory(g);
            if (!categoryMap[cat]) categoryMap[cat] = [];
            const rawIds = g.questionIds || g.ids || (g.questions ? g.questions.map(q => q.id) : []);
            const qIds = rawIds.map(Number).filter(n => !isNaN(n)).sort((a,b)=>a-b);
            if (!qIds.length) return;
            const qStart = qIds[0];
            const qEnd = qIds[qIds.length - 1];
            const range = `Questions ${qStart}–${qEnd}`;
            const exNum = categoryMap[cat].length + 1;
            const pNum = Number(g.part) || Math.ceil(qStart / 10) || 1;

            categoryMap[cat].push({
              exerciseNumber: exNum,
              sourceType: isRecentActual ? 'recent_actual' : 'cambridge',
              sourceLabel: isRecentActual ? 'Recent Actual' : 'Cambridge Official',
              badgeText: isRecentActual ? `RECENT ACTUAL • TEST ${test.testNo}` : `CAMBRIDGE ${test.book} • TEST ${test.testNo}`,
              title: `Exercise ${exNum}`,
              book: test.book,
              testNo: test.testNo,
              part: pNum,
              partTitle: `Listening Part ${pNum}`,
              source: isRecentActual
                ? `from Recent Actual Listening Test ${test.testNo}${g.heading ? ` — ${g.heading}` : ''}`
                : `from Cambridge IELTS ${test.book} Academic Listening Test ${test.testNo}`,
              qRange: range,
              questionsCount: qIds.length,
              link: `/cambridge-listening-v2?book=${test.book}&test=${test.testNo}&part=${pNum}&section=${qStart}-${qEnd}`
            });
          });
        });

        allBankDocs.forEach(doc => {
          const cat = getCategory({ type: doc.type, instruction: '', title: '', heading: '' });
          if (!categoryMap[cat]) categoryMap[cat] = [];
          const num = parseInt(String(doc.pracNumber).replace(/\D/g, ''), 10) || 1;
          const qCount = (doc.listening && Array.isArray(doc.listening.questions)) ? doc.listening.questions.length : 10;
          const exNum = categoryMap[cat].length + 1;
          categoryMap[cat].push({
            exerciseNumber: exNum,
            sourceType: 'practice_bank',
            sourceLabel: 'Practice Bank',
            badgeText: `PRACTICE BANK • SET ${num}`,
            title: `Practice Set ${num}`,
            setNumber: num,
            part: 1,
            partTitle: `${doc.type || 'Listening'} Practice`,
            source: `from IELTS Mockpoint Practice Bank`,
            qRange: `Questions 1–${qCount}`,
            questionsCount: qCount,
            link: `/listening-practice?pracNumber=${num}&type=${encodeURIComponent(doc.type)}`
          });
        });

        for (const k in categoryMap) {
          allCounts[k] = categoryMap[k].length;
        }

        cachedListeningExerciseIndex = { categoryMap, allCounts };
        cachedListeningExerciseTime = now;
      }

      let matchedCat = 'Note-Completion';
      const exactMatch = Object.keys(categoryMap).find(k => k.toLowerCase().replace(/[-_]+/g, ' ') === normalizedKey);
      if (exactMatch) {
        matchedCat = exactMatch;
      } else {
        const partial = Object.keys(categoryMap).find(k => {
          const lk = k.toLowerCase().replace(/[-_]+/g, ' ');
          return lk.includes(normalizedKey) || normalizedKey.includes(lk);
        });
        if (partial) matchedCat = partial;
      }

      let exercises = categoryMap[matchedCat] || [];
      const cambridgeCount = exercises.filter(x => x.sourceType === 'cambridge').length;
      const recentCount = exercises.filter(x => x.sourceType === 'recent_actual').length;
      const bankCount = exercises.filter(x => x.sourceType === 'practice_bank').length;

      if (sourceFilter === 'cambridge') {
        exercises = exercises.filter(x => x.sourceType === 'cambridge');
      } else if (sourceFilter === 'recent_actual') {
        exercises = exercises.filter(x => x.sourceType === 'recent_actual');
      } else if (sourceFilter === 'practice_bank') {
        exercises = exercises.filter(x => x.sourceType === 'practice_bank');
      }

      res.json({
        success: true,
        type: matchedCat,
        typeName: matchedCat,
        totalExercises: exercises.length,
        cambridgeCount,
        recentCount,
        bankCount,
        categoryCounts: allCounts,
        exercises
      });
    } catch (err) {
      console.error("Error fetching listening exercises:", err);
      res.status(500).json({ error: "Failed to fetch listening exercises" });
    }
  });

  app.get(["/listening-exercises", "/listening-exercises.html"], (req, res) => {
    return sendExercisePageWithSeo(req, res, "listening-exercises.html", "Listening", "/listening-exercises");
  });

  // Cambridge GT Listening Test Hub
  app.get(["/cambridge-gt-listening", "/cambridge-gt-listening.html"], (req, res) => {
    res.sendFile(path.join(__dirname, "public", "cambridge-gt-listening.html"));
  });

  // Cambridge GT Writing Test Hub
  app.get(["/cambridge-gt-writing", "/cambridge-gt-writing.html"], (req, res) => {
    res.sendFile(path.join(__dirname, "public", "cambridge-gt-writing.html"));
  });

  // Cambridge Academic Writing Test Hub
  app.get(["/cambridge-academic-writing", "/cambridge-academic-writing.html"], (req, res) => {
    res.sendFile(path.join(__dirname, "public", "cambridge-writing.html"));
  });

  // Recent IELTS Listening Real Tests
  app.get(["/recent-listening-tests", "/recent-listening-tests.html", "/recent-listening-real-tests"], (req, res) => {
    res.sendFile(path.join(__dirname, "public", "recent-listening-tests.html"));
  });

  // Recent IELTS Reading Real Tests
  app.get(["/recent-reading-tests", "/recent-reading-tests.html", "/recent-reading-real-tests"], (req, res) => {
    res.sendFile(path.join(__dirname, "public", "recent-reading-tests.html"));
  });

  // Recent IELTS Writing Real Tests
  app.get(["/recent-writing-tests", "/recent-writing-tests.html", "/recent-writing-real-tests"], (req, res) => {
    res.sendFile(path.join(__dirname, "public", "recent-writing-tests.html"));
  });

  // All Essential Links & Resources Directory
  app.get(["/essential-links", "/essential-links.html", "/resources", "/all-links", "/directory"], (req, res) => {
    res.sendFile(path.join(__dirname, "public", "essential-links.html"));
  });

  // Daily IELTS Exam Events & Live Leaderboards
  app.get(["/daily-exams", "/daily-exams.html", "/daily-exam", "/leaderboards", "/leaderboards.html"], (req, res) => {
    res.sendFile(path.join(__dirname, "public", "daily-exams.html"));
  });

  // ==========================================
  // WRITING EXERCISES BY QUESTION TYPE
  // ==========================================
  function classifyCambridgeWritingTask(part, text) {
    const s = String(text || "").toLowerCase();
    if (Number(part) === 1) {
      const hasLine = /line graph|\bgraph\b/.test(s);
      const hasBar = /bar chart|bar graph/.test(s);
      const hasPie = /pie chart/.test(s);
      const hasTable = /\btable\b/.test(s);
      const chartKinds = [hasLine, hasBar, hasPie, hasTable].filter(Boolean).length;
      if (/(?:graph|chart|table|diagram).*?\band\b.*?(?:graph|chart|table|diagram)/.test(s) || chartKinds >= 2 || /two charts|two graphs|chart and table|graph and table/.test(s)) return "Mixed-Charts";
      if (/\bmap\b|\bmaps\b|floor plan|\bplan [ab]\b|layout of|town of|island|village|redevelopment|changes that took place/.test(s)) return "Map";
      if (/process|diagram|cycle|how .* (?:is|are) (?:made|produced|manufactured|recycled|generated)|stages/.test(s)) return "Process-Diagram";
      if (hasBar) return "Bar-Chart";
      if (hasPie) return "Pie-Chart";
      if (hasTable) return "Table";
      if (hasLine) return "Line-Graph";
      return "Mixed-Charts";
    }
    if (/positive or negative development|positive or a negative/.test(s)) return "Positive-Negative";
    if (/advantages.*disadvantages|outweigh the disadvantages|benefits.*drawbacks/.test(s)) return "Advantages-Disadvantages";
    if (/discuss both (?:these )?views|discuss both sides/.test(s)) return "Discussion-Essay";
    if (/problems?.*solutions?|causes?.*solutions?|measures can be taken|reasons.*how can/.test(s) || (/what are the causes|what problems/.test(s) && /solve|address|tackle|solutions?|measures/.test(s))) return "Problem-Solution";
    if (/\?.*\?/.test(s.split("give reasons for your answer")[0]) && !/agree or disagree/.test(s)) return "Two-Part-Question";
    if (/agree or disagree|to what extent do you agree/.test(s)) return "Opinion-Essay";
    return "Opinion-Essay";
  }

  let cachedWritingIndex = null;
  let cachedWritingTime = 0;

  app.get("/api/writing-exercises", async (req, res) => {
    try {
      res.set("Cache-Control", "public, max-age=0, must-revalidate");
      const db = mongoose.connection.db || req.app.locals.db;
      const type = req.query.type || "Bar-Chart";
      const sourceFilter = String(req.query.source || "all").toLowerCase();
      const typeMap = {
        "Line-Graph": "Line Graph", "Bar-Chart": "Bar Chart", "Pie-Chart": "Pie Chart",
        "Table": "Table", "Process-Diagram": "Process Diagram", "Map": "Map Comparison",
        "Mixed-Charts": "Mixed Charts", "Opinion-Essay": "Opinion Essay",
        "Discussion-Essay": "Discussion Essay", "Problem-Solution": "Problem & Solution",
        "Advantages-Disadvantages": "Advantages & Disadvantages",
        "Two-Part-Question": "Two-Part Question", "Positive-Negative": "Positive or Negative"
      };
      const decoded = decodeURIComponent(type).replace(/[-_\s]+/g, "").toLowerCase();
      const matchedKey = Object.keys(typeMap).find(k => k.replace(/[-_\s]+/g, "").toLowerCase() === decoded) || type;

      const now = Date.now();
      if (!cachedWritingIndex || (now - cachedWritingTime >= 5 * 60 * 1000)) {
        const [bankDocs, recentDocs] = await Promise.all([
          db.collection("writing-practices").find({ pracNumber: /^Set-\d+$/ }).toArray(),
          db.collection("cambridgewritings")
            .find({ $or: [{ book: 2026 }, { book: "2026" }, { bookNumber: 2026 }] })
            .sort({ testNo: 1, testNumber: 1 })
            .toArray()
        ]);

        const byType = {};
        const categoryCounts = {};
        Object.keys(typeMap).forEach(k => { byType[k] = []; categoryCounts[k] = 0; });

        // 1. Practice Bank sets (sorted numerically by Set-N)
        bankDocs.sort((a, b) => {
          const na = parseInt(String(a.pracNumber || "").replace(/\D/g, ""), 10) || 0;
          const nb = parseInt(String(b.pracNumber || "").replace(/\D/g, ""), 10) || 0;
          return na - nb;
        });
        bankDocs.forEach((doc, idx) => {
          const key = Object.keys(typeMap).find(k => k === doc.type);
          if (!key) return;
          const setNum = parseInt(String(doc.pracNumber || "Set-1").replace(/\D/g, ""), 10) || idx + 1;
          const q = doc.writing && doc.writing.questions && doc.writing.questions[0];
          const part = q ? Number(q.part) : 1;
          const source = doc.source || `Practice Bank Set ${setNum}`;
          const image = q && q.image && q.image.length > 0 ? q.image[0] : null;
          byType[key].push({
            setNumber: setNum,
            pracNumber: doc.pracNumber,
            type: key,
            typeName: typeMap[key],
            part,
            task: part === 1 ? "Task 1" : "Task 2",
            sourceType: "practice_bank",
            sourceLabel: "Practice Bank",
            badgeText: `PRACTICE BANK • TASK ${part} • SET ${setNum}`,
            source,
            image,
            title: `${typeMap[key]} – Set ${setNum}`,
            link: `/writing-practice?pracNumber=${encodeURIComponent(doc.pracNumber)}&type=${encodeURIComponent(key)}`
          });
        });

        // 2. Recent Actual 2026 Writing Tests (1-30, Task 1 & Task 2)
        recentDocs.sort((a, b) => (Number(a.testNo || a.testNumber) || 0) - (Number(b.testNo || b.testNumber) || 0));
        recentDocs.forEach(doc => {
          const tNo = Number(doc.testNo || doc.testNumber);
          if (!tNo) return;
          const qs = (doc.writing && Array.isArray(doc.writing.questions)) ? doc.writing.questions : [];
          qs.forEach(q => {
            const part = Number(q.part) || 1;
            const cat = classifyCambridgeWritingTask(part, q.question || q.prompt || "");
            if (!byType[cat]) return;
            const image = q.image && q.image.length > 0 ? q.image[0] : null;
            byType[cat].push({
              setNumber: tNo,
              testNo: tNo,
              book: 2026,
              pracNumber: `Recent-2026-T${tNo}-P${part}`,
              type: cat,
              typeName: typeMap[cat],
              part,
              task: part === 1 ? "Task 1" : "Task 2",
              sourceType: "recent_actual",
              sourceLabel: "Recent Actual",
              badgeText: `RECENT ACTUAL • TEST ${tNo}`,
              source: `from Recent Actual Writing Test ${tNo} (Task ${part})`,
              image,
              title: `${typeMap[cat]} – Recent Test ${tNo}`,
              link: `/cambridge/writing/2026/${tNo}?task=${part}`
            });
          });
        });

        Object.keys(typeMap).forEach(k => { categoryCounts[k] = byType[k].length; });
        cachedWritingIndex = { byType, categoryCounts };
        cachedWritingTime = now;
      }

      const allTypeExercises = cachedWritingIndex.byType[matchedKey] || [];
      const recentCount = allTypeExercises.filter(x => x.sourceType === "recent_actual").length;
      const bankCount = allTypeExercises.filter(x => x.sourceType === "practice_bank").length;

      let exercises = allTypeExercises;
      if (sourceFilter === "recent_actual") {
        exercises = allTypeExercises.filter(x => x.sourceType === "recent_actual");
      } else if (sourceFilter === "practice_bank" || sourceFilter === "bank") {
        exercises = allTypeExercises.filter(x => x.sourceType === "practice_bank");
      }

      res.json({
        success: true,
        type: matchedKey,
        typeName: typeMap[matchedKey] || matchedKey,
        totalExercises: exercises.length,
        recentCount,
        bankCount,
        exercises,
        categoryCounts: cachedWritingIndex.categoryCounts
      });
    } catch (err) {
      console.error("Error fetching writing exercises:", err);
      res.status(500).json({ error: "Failed to fetch writing exercises" });
    }
  });

  app.get(["/writing-exercises", "/writing-exercises.html"], (req, res) => {
    return sendExercisePageWithSeo(req, res, "writing-exercises.html", "Writing", "/writing-exercises");
  });

  // ==========================================
  // CAMBRIDGE AUDIO STREAM PROXY & HUB (Keep-Alive + Timeout + Cache-Friendly)
  // ==========================================
  const audioHttpAgent = new http.Agent({ keepAlive: true, maxSockets: 100 });
  const audioHttpsAgent = new https.Agent({ keepAlive: true, maxSockets: 100 });

  app.get("/api/cambridge-proxy-audio", (req, res) => {
    const { url } = req.query;
    if (!url) return res.status(400).send("Audio URL required");

    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
        return res.status(400).send("Invalid Audio URL");
      }
      const isHttps = parsedUrl.protocol === "https:";
      const client = isHttps ? https : http;
      const agent = isHttps ? audioHttpsAgent : audioHttpAgent;

      const requestHeaders = {};
      if (req.headers.range) requestHeaders["range"] = req.headers.range;

      const remoteReq = client.get(url, { headers: requestHeaders, agent }, (remoteRes) => {
        if (remoteRes.statusCode >= 300 && remoteRes.statusCode < 400 && remoteRes.headers.location) {
          remoteRes.resume();
          return res.redirect(`/api/cambridge-proxy-audio?url=${encodeURIComponent(remoteRes.headers.location)}`);
        }
        res.status(remoteRes.statusCode);
        const headersToForward = ["content-type", "content-length", "content-range", "accept-ranges"];
        headersToForward.forEach((h) => {
          if (remoteRes.headers[h]) res.setHeader(h, remoteRes.headers[h]);
        });
        res.setHeader("Accept-Ranges", "bytes");
        res.setHeader("Cache-Control", "public, max-age=86400");
        remoteRes.pipe(res);
      });

      remoteReq.setTimeout(15000, () => {
        remoteReq.destroy(new Error("Upstream audio request timed out"));
      });

      // Prevent socket leaks if student closes tab or seeks to another part
      res.on("close", () => {
        if (!remoteReq.destroyed) remoteReq.destroy();
      });

      remoteReq.on("error", (err) => {
        console.error("Audio proxy streaming error:", err.message);
        if (!res.headersSent) res.status(502).send("Failed to stream audio");
      });
    } catch (err) {
      res.status(400).send("Invalid Audio URL");
    }
  });

  // ==========================================
  // EXTERNAL IMAGE HOTLINK BYPASS PROXY (WITH REDIRECT SUPPORT)
  // ==========================================
  // ==========================================
  // EXTERNAL IMAGE HOTLINK BYPASS PROXY (100% BYPASS)
  // ==========================================
  app.get("/api/proxy-image", (req, res) => {
    const { url } = req.query;
    if (!url) return res.status(400).send("Image URL required");

    try {
      // 403 Forbidden bypass করার জন্য বিশ্বস্ত CDN গেটওয়ে ব্যবহার
      const cdnUrl = `https://images.weserv.nl/?url=${encodeURIComponent(url)}&default=${encodeURIComponent(url)}`;
      
      const parsedUrl = new URL(cdnUrl);
      const client = parsedUrl.protocol === "https:" ? https : http;

      const requestOptions = {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
          "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
        }
      };

      client.get(cdnUrl, requestOptions, (remoteRes) => {
        // Redirection handle
        if (remoteRes.statusCode >= 300 && remoteRes.statusCode < 400 && remoteRes.headers.location) {
          return res.redirect(`/api/proxy-image?url=${encodeURIComponent(remoteRes.headers.location)}`);
        }

        res.status(remoteRes.statusCode);
        if (remoteRes.headers["content-type"]) res.setHeader("Content-Type", remoteRes.headers["content-type"]);
        if (remoteRes.headers["cache-control"]) res.setHeader("Cache-Control", "public, max-age=86400");
        remoteRes.pipe(res);
      }).on("error", (err) => {
        console.error("Image proxy CDN stream error:", err.message);
        if (!res.headersSent) res.status(500).send("Failed to stream image");
      });
    } catch (err) {
      res.status(400).send("Invalid Image URL");
    }
  });
  app.get(["/practice-hub", "/practice-hub/"], (req, res) => {
    const targetPath = path.join(__dirname, "FrontPage", "Frontend", "Practice-hub", "Practice-hub.html");
    res.sendFile(targetPath, (err) => {
      if (err && !res.headersSent) res.status(err.status || 500).send(err.message);
    });
  });
  // ==========================================
  // BLOG & LESSON ADMIN BUILDER PAGES
  // ==========================================
  app.get(["/blog-builder", "/admin/blog-builder"], (req, res) => {
    res.sendFile(path.join(__dirname, "views", "admin", "blog-builder.html"));
  });

  app.get(["/lesson-builder", "/admin/lesson-builder"], (req, res) => {
    res.sendFile(path.join(__dirname, "views", "admin", "lesson-builder.html"));
  });

  // ==========================================
  // BLOG REST APIS (SAVE & RETRIEVE)
  // ==========================================
  app.post("/api/blogs", requireAdminSession, async (req, res) => {
    try {
      const payload = req.body;
      const query = payload._id
        ? { _id: payload._id }
        : { slug: payload.slug };

      const blog = await Blog.findOneAndUpdate(query, payload, {
        new: true,
        upsert: true,
        runValidators: true,
      });

      res.status(200).json({ success: true, message: "Blog saved successfully!", data: blog });
    } catch (err) {
      console.error("Blog save error:", err);
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.get("/api/blogs", async (req, res) => {
    try {
      const { category, search } = req.query;
      const filter = { isPublished: true };

      if (category && category !== "All") filter.category = category;
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: "i" } },
          { excerpt: { $regex: search, $options: "i" } },
          { tags: { $regex: search, $options: "i" } }
        ];
      }

      const blogs = await Blog.find(filter).sort({ createdAt: -1 }).lean();
      res.status(200).json({ success: true, data: blogs });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.get("/api/blogs/:slug", async (req, res) => {
    try {
      const blog = await Blog.findOneAndUpdate(
        { slug: req.params.slug, isPublished: true },
        { $inc: { views: 1 } },
        { new: true }
      ).lean();

      if (!blog) return res.status(404).json({ success: false, message: "Blog post not found" });
      res.status(200).json({ success: true, data: blog });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // ==========================================
  // LESSON REST APIS (SAVE & RETRIEVE)
  // ==========================================
  app.post("/api/lessons", requireAdminSession, async (req, res) => {
    try {
      const payload = req.body;
      const query = payload._id
        ? { _id: payload._id }
        : { module: payload.module, lessonNumber: payload.lessonNumber };

      const lesson = await Lesson.findOneAndUpdate(query, payload, {
        new: true,
        upsert: true,
        runValidators: true,
      });

      res.status(200).json({ success: true, message: "Lesson saved successfully!", data: lesson });
    } catch (err) {
      console.error("Lesson save error:", err);
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.get("/api/lessons", async (req, res) => {
    try {
      const { module } = req.query;
      const filter = { isPublished: true };
      if (module) filter.module = String(module).toLowerCase();

      const lessons = await Lesson.find(filter).sort({ lessonNumber: 1 }).lean();
      res.status(200).json({ success: true, data: lessons });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // // Public Hub HTML Endpoints
  // app.get(["/blog", "/blog/"], (req, res) => {
  //   res.sendFile(path.join(__dirname, "views", "blog.html"));
  // });

  // app.get(["/learn", "/learn/"], (req, res) => {
  //   res.sendFile(path.join(__dirname, "views", "learn.html"));
  // });
  // Dedicated Single Blog Page with Server-Side Rendering (SSR)
  app.get("/blog/:slug", async (req, res) => {
    try {
      const slug = req.params.slug;
      let blog = await Blog.findOne({ slug: slug, isPublished: true }).lean();

      if (!blog) {
        blog = await Blog.findOne({
          slug: new RegExp("^" + slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", "i"),
          isPublished: true
        }).lean();
        if (blog) {
          return res.redirect(301, "/blog/" + blog.slug);
        }
      }

      if (!blog) {
        return res.redirect(302, "/blog");
      }

      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.send(renderBlogPage(blog));
    } catch (err) {
      console.error("Error rendering blog SSR:", err);
      return res.sendFile(path.join(__dirname, "views", "single-blog.html"));
    }
  });

  // Dedicated Single Lesson Page with Server-Side Rendering (SSR)
  app.get("/learn/:module/:slug", async (req, res) => {
    try {
      const moduleName = String(req.params.module || "").toLowerCase();
      const slug = req.params.slug;

      let lesson = await Lesson.findOne({
        module: moduleName,
        slug: slug,
        isPublished: true
      }).lean();

      if (!lesson) {
        const allModuleLessons = await Lesson.find({ module: moduleName, isPublished: true }).lean();
        const normalizedSlug = String(slug).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
        lesson = allModuleLessons.find(item => {
          const itemSlug = item.slug ? String(item.slug).toLowerCase() : String(item.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
          return itemSlug === normalizedSlug;
        });
      }

      if (!lesson) {
        return res.redirect(302, "/learn");
      }

      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.send(renderLessonPage(lesson, moduleName, slug));
    } catch (err) {
      console.error("Error rendering lesson SSR:", err);
      return res.sendFile(path.join(__dirname, "views", "single-lesson.html"));
    }
  });

  // API to fetch single lesson by module & slug
  app.get("/api/lessons/:module/:slug", async (req, res) => {
    try {
      const lesson = await Lesson.findOne({
        module: String(req.params.module).toLowerCase(),
        slug: req.params.slug,
        isPublished: true,
      }).lean();

      if (!lesson) return res.status(404).json({ success: false, message: "Lesson not found" });
      res.status(200).json({ success: true, data: lesson });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.get(["/faq", "/faq.html"], (req, res) => {
  res.sendFile(path.join(__dirname, "views", "faq.html"));
});
app.get(["/admin", "/admin/dashboard", "/admin-dashboard"], (req, res) => {
  res.sendFile(path.join(__dirname, "views", "admin", "dashboard.html"));
});
app.get(["/admin/qa-monitor", "/admin/qa"], (req, res) => {
  res.sendFile(path.join(__dirname, "views", "admin", "qa-monitor.html"));
});
app.get(["/admin/live-oversight", "/admin/oversight"], (req, res) => {
  res.sendFile(path.join(__dirname, "views", "admin", "live-oversight.html"));
});
app.get(["/admin/ai-monitor", "/admin/speaking-writing-monitor"], (req, res) => {
  res.sendFile(path.join(__dirname, "views", "admin", "ai-monitor.html"));
});

app.get(["/pricing", "/pricing.html"], (req, res) => {
  res.sendFile(path.join(__dirname, "FrontPage", "Frontend", "pricing.html"));
});

app.get(["/courses", "/courses.html", "/preparation", "/preparation.html"], (req, res) => {
  res.sendFile(path.join(__dirname, "FrontPage", "Frontend", "courses.html"));
});

app.get(["/refund-policy", "/refund-policy.html"], (req, res) => {
  res.sendFile(path.join(__dirname, "FrontPage", "Frontend", "refund-policy.html"));
});

app.get(["/dashboard", "/student-dashboard", "/candidate-dashboard"], (req, res) => {
  res.sendFile(path.join(__dirname, "FrontPage", "Frontend", "dashboard.html"));
});
app.get("/admin/cambridge-reading-builder", (req, res) => {
  res.render("admin/cambridge-reading-builder", {
    pageTitle: "Cambridge Reading Builder"
  });
});

app.get("/admin/cambridge-listening-builder", (req, res) => {
  res.render("admin/cambridge-listening-builder", {
    pageTitle: "Cambridge Listening Builder"
  });
});
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "FrontPage", "Frontend", "home.html"));
});

const WRITING_SAMPLES = require("./data/writingSamples");
const { renderWritingSamplePage } = require("./data/renderWritingSamplePage");
const SPEAKING_CUE_CARDS = require("./data/speakingCueCards");
const { renderSpeakingCueCardPage } = require("./data/renderSpeakingCueCardPage");

app.get("/writing-samples/:slug", (req, res) => {
  const sample = WRITING_SAMPLES.find(s => s.slug === req.params.slug);
  if (!sample) return res.redirect(302, "/writing-samples");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  return res.send(renderWritingSamplePage(sample, WRITING_SAMPLES));
});

app.get(["/speaking-cue-cards", "/speaking-cue-cards/"], (req, res) => {
  return res.sendFile(path.join(__dirname, "FrontPage", "Frontend", "speaking-cue-cards.html"));
});

app.get("/speaking-cue-cards/:slug", (req, res) => {
  const card = SPEAKING_CUE_CARDS.find(c => c.slug === req.params.slug);
  if (!card) return res.redirect(302, "/speaking-cue-cards");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  return res.send(renderSpeakingCueCardPage(card, SPEAKING_CUE_CARDS));
});


// ==========================================
// DYNAMIC SITEMAP.XML ROUTE
// ==========================================
app.get('/sitemap.xml', async (req, res) => {
  try {
    const escapeXml = (unsafe) => {
      if (!unsafe) return '';
      return String(unsafe).replace(/[<>&'"]/g, (c) => {
        switch (c) {
          case '<': return '&lt;';
          case '>': return '&gt;';
          case '&': return '&amp;';
          case '\'': return '&apos;';
          case '"': return '&quot;';
        }
      });
    };

    // 1. Fetch from Database
    let blogs = [];
    let lessons = [];
    let cambridgeListeningDocs = [];
    let cambridgeReadingDocs = [];
    let cambridgeListeningV2Docs = [];
    let cambridgeReadingV2Docs = [];
    let cambridgeWritingDocs = [];
    let fullMockDocs = [];

    try { blogs = await Blog.find({ isPublished: true }, 'slug updatedAt createdAt').lean(); } catch(e){}
    try { lessons = await Lesson.find({ isPublished: true }, 'module slug updatedAt createdAt').lean(); } catch(e){}
    try { cambridgeListeningDocs = await CambridgeListening.find({}, 'book testNo bookNumber testNumber updatedAt').lean(); } catch(e){}
    try { cambridgeReadingDocs = await CambridgeReading.find({}, 'book testNo bookNumber testNumber updatedAt').lean(); } catch(e){}
    try {
      const db = mongoose.connection.db;
      cambridgeListeningV2Docs = await db.collection('cambridge_listening_v2').find({}, { projection: { book: 1, testNo: 1, bookNumber: 1, testNumber: 1, updatedAt: 1 } }).lean ? await db.collection('cambridge_listening_v2').find({}, { projection: { book: 1, testNo: 1, bookNumber: 1, testNumber: 1, updatedAt: 1 } }).toArray() : await db.collection('cambridge_listening_v2').find({}, { projection: { book: 1, testNo: 1, bookNumber: 1, testNumber: 1, updatedAt: 1 } }).toArray();
      cambridgeReadingV2Docs = await db.collection('cambridge_reading_v2').find({}, { projection: { book: 1, testNo: 1, bookNumber: 1, testNumber: 1, updatedAt: 1 } }).toArray();
      cambridgeWritingDocs = await db.collection('cambridgewritings').find({}, { projection: { book: 1, testNo: 1, bookNumber: 1, testNumber: 1, updatedAt: 1 } }).toArray();
      fullMockDocs = await db.collection('test-questions').find({}, { projection: { mockNumber: 1, updatedAt: 1 } }).toArray();
    } catch(e){}

    // 2. High-value Core Landing Pages
    const today = new Date().toISOString().split('T')[0];

    const staticPages = [
      { url: '', priority: '1.0', changefreq: 'daily', lastmod: today },
      { url: '/essential-links', priority: '0.98', changefreq: 'daily', lastmod: today },
      { url: '/mocks', priority: '0.98', changefreq: 'daily', lastmod: today },
      { url: '/premium-academic-full-mock', priority: '0.95', changefreq: 'daily', lastmod: today },
      { url: '/regular-academic-full-mock', priority: '0.95', changefreq: 'daily', lastmod: today },
      { url: '/general-academic-full-mock', priority: '0.95', changefreq: 'daily', lastmod: today },
      { url: '/cambridge-reading', priority: '0.98', changefreq: 'daily', lastmod: today },
      { url: '/cambridge-gt-reading', priority: '0.95', changefreq: 'daily', lastmod: today },
      { url: '/cambridge-listening', priority: '0.98', changefreq: 'daily', lastmod: today },
      { url: '/cambridge-gt-listening', priority: '0.95', changefreq: 'daily', lastmod: today },
      { url: '/cambridge-writing', priority: '0.98', changefreq: 'daily', lastmod: today },
      { url: '/cambridge-gt-writing', priority: '0.95', changefreq: 'daily', lastmod: today },
      { url: '/recent-reading-tests', priority: '0.95', changefreq: 'daily', lastmod: today },
      { url: '/recent-listening-tests', priority: '0.95', changefreq: 'daily', lastmod: today },
      { url: '/recent-writing-tests', priority: '0.95', changefreq: 'daily', lastmod: today },
      { url: '/speaking', priority: '0.98', changefreq: 'daily', lastmod: today },
      { url: '/practice-hub', priority: '0.95', changefreq: 'daily', lastmod: today },
      { url: '/courses', priority: '0.96', changefreq: 'daily', lastmod: today },
      { url: '/daily-exams', priority: '0.95', changefreq: 'daily', lastmod: today },
      { url: '/band-calculator', priority: '0.90', changefreq: 'weekly', lastmod: today },
      { url: '/listening-spelling-game', priority: '0.90', changefreq: 'weekly', lastmod: today },
      { url: '/writing-samples', priority: '0.92', changefreq: 'weekly', lastmod: today },
      { url: '/speaking-cue-cards', priority: '0.92', changefreq: 'weekly', lastmod: today },
      { url: '/reading-exercises', priority: '0.88', changefreq: 'weekly', lastmod: today },
      { url: '/listening-exercises', priority: '0.88', changefreq: 'weekly', lastmod: today },
      { url: '/writing-exercises', priority: '0.88', changefreq: 'weekly', lastmod: today },
      { url: '/blog', priority: '0.95', changefreq: 'daily', lastmod: today },
      { url: '/learn', priority: '0.92', changefreq: 'daily', lastmod: today },
      { url: '/pricing', priority: '0.80', changefreq: 'weekly', lastmod: today },
      { url: '/about', priority: '0.75', changefreq: 'monthly', lastmod: today },
      { url: '/contact', priority: '0.75', changefreq: 'monthly', lastmod: today },
      { url: '/institutes', priority: '0.75', changefreq: 'weekly', lastmod: today },
      { url: '/faq', priority: '0.80', changefreq: 'monthly', lastmod: today },
      { url: '/privacy-policy', priority: '0.60', changefreq: 'monthly', lastmod: today },
      { url: '/terms-of-service', priority: '0.60', changefreq: 'monthly', lastmod: today },
      { url: '/refund-policy', priority: '0.65', changefreq: 'monthly', lastmod: today },
      { url: '/disclaimer', priority: '0.60', changefreq: 'monthly', lastmod: today },
      { url: '/cookie-policy', priority: '0.60', changefreq: 'monthly', lastmod: today }
    ];

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
    const seenLocs = new Set();
    const pushUrl = (loc, { lastmod, changefreq = 'weekly', priority = '0.85' } = {}) => {
      if (!loc || seenLocs.has(loc)) return;
      seenLocs.add(loc);
      xml += '  <url>\n';
      xml += '    <loc>' + loc + '</loc>\n';
      if (lastmod) xml += '    <lastmod>' + lastmod + '</lastmod>\n';
      xml += '    <changefreq>' + changefreq + '</changefreq>\n';
      xml += '    <priority>' + priority + '</priority>\n';
      xml += '  </url>\n';
    };

    // (A) Static Landing Pages
    staticPages.forEach(page => {
      pushUrl('https://ieltsmockpoint.com' + page.url, { lastmod: page.lastmod, changefreq: page.changefreq, priority: page.priority });
    });

    // (A2) Individual IELTS Writing Sample Pages (Blog-style SEO Pages)
    WRITING_SAMPLES.forEach(ws => {
      pushUrl('https://ieltsmockpoint.com/writing-samples/' + ws.slug, { lastmod: today, changefreq: 'weekly', priority: '0.88' });
    });

    // (A3) Individual IELTS Speaking Cue Card Pages (Auto-added to sitemap)
    SPEAKING_CUE_CARDS.forEach(cc => {
      pushUrl('https://ieltsmockpoint.com/speaking-cue-cards/' + cc.slug, { lastmod: today, changefreq: 'weekly', priority: '0.88' });
    });

    // (A4) Question-Type Practice Exercise Category Pages
    const exerciseCategories = [
      { base: '/reading-exercises', types: ['Summary Completion', 'True-False-NotGiven', 'Yes-No-NotGiven', 'Matching-Headings', 'Note-Completion', 'Multiple Choice', 'Multiple Choice (Two Choices)', 'Matching Information', 'Sentence Completion', 'Matching Features', 'Table-Completion'] },
      { base: '/listening-exercises', types: ['Note-Completion', 'Form-Completion', 'Table-Completion', 'Multiple Choice', 'Multiple Choice (Two Choices)', 'Matching', 'Map-Labelling', 'Flow-chart Completion'] },
      { base: '/writing-exercises', types: ['Bar-Chart', 'Line-Graph', 'Pie-Chart', 'Table', 'Process-Diagram', 'Map', 'Mixed-Charts', 'Opinion-Essay', 'Discussion-Essay', 'Advantages-Disadvantages', 'Two-Part-Question', 'Problem-Solution', 'Positive-Negative'] }
    ];
    exerciseCategories.forEach(({ base, types }) => {
      types.forEach(typeSlug => {
        pushUrl('https://ieltsmockpoint.com' + base + '?type=' + escapeXml(encodeURIComponent(typeSlug)), { lastmod: today, changefreq: 'weekly', priority: '0.85' });
      });
    });

    // (B) Authentic IELTS Speaking Mock Tests
    const speakingTestsList = require("./data/speakingTests");
    speakingTestsList.forEach(st => {
      pushUrl('https://ieltsmockpoint.com/speaking-test?id=' + st.id, { lastmod: today, changefreq: 'weekly', priority: '0.90' });
    });

    // (C) Full Mock Tests (All DB test-questions + 1..12 fallback)
    fullMockDocs.forEach(item => {
      if (item.mockNumber) {
        pushUrl('https://ieltsmockpoint.com/test3?mockNumber=' + escapeXml(encodeURIComponent(String(item.mockNumber))), { lastmod: today, changefreq: 'weekly', priority: '0.90' });
      }
    });
    for (let mId = 1; mId <= 12; mId++) {
      pushUrl('https://ieltsmockpoint.com/test3?mockNumber=' + mId, { lastmod: today, changefreq: 'weekly', priority: '0.90' });
    }

    // (D) Blog Posts (All 60 SSR Blogs)
    blogs.forEach(post => {
      if (post.slug) {
        pushUrl('https://ieltsmockpoint.com/blog/' + encodeURIComponent(post.slug), { lastmod: today, changefreq: 'weekly', priority: '0.85' });
      }
    });

    // (E) Lessons (All 52 SSR Lessons)
    lessons.forEach(lesson => {
      if (lesson.module && lesson.slug) {
        pushUrl('https://ieltsmockpoint.com/learn/' + encodeURIComponent(lesson.module) + '/' + encodeURIComponent(lesson.slug), { lastmod: today, changefreq: 'weekly', priority: '0.85' });
      }
    });

    // (F) Cambridge Listening Tests (V2 canonical + non-redirecting V1)
    const listeningV2Keys = new Set();
    cambridgeListeningV2Docs.forEach(item => {
      const b = item.book || item.bookNumber;
      const t = item.testNo || item.testNumber;
      if (b && t) {
        listeningV2Keys.add(`${b}:${t}`);
        const isGT = String(b).toLowerCase().includes('gt');
        pushUrl('https://ieltsmockpoint.com/cambridge-listening-v2?book=' + escapeXml(b) + '&amp;test=' + escapeXml(t) + (isGT ? '&amp;track=gt' : ''), { lastmod: today, changefreq: 'monthly', priority: '0.88' });
      }
    });
    cambridgeListeningDocs.forEach(item => {
      const b = item.book || item.bookNumber;
      const t = item.testNo || item.testNumber;
      const bn = Number(b);
      if (b && t && !(bn >= 12 && bn <= 21) && !listeningV2Keys.has(`${b}:${t}`)) {
        pushUrl('https://ieltsmockpoint.com/cambridge-listening-test?book=' + escapeXml(b) + '&amp;test=' + escapeXml(t), { lastmod: today, changefreq: 'monthly', priority: '0.85' });
      }
    });

    // (G) Cambridge Reading Tests (V2 canonical + non-redirecting V1)
    const readingV2Keys = new Set();
    cambridgeReadingV2Docs.forEach(item => {
      const b = item.book || item.bookNumber;
      const t = item.testNo || item.testNumber;
      if (b && t) {
        readingV2Keys.add(`${b}:${t}`);
        const isGT = String(b).toLowerCase().includes('gt');
        pushUrl('https://ieltsmockpoint.com/cambridge-reading-v2?book=' + escapeXml(b) + '&amp;test=' + escapeXml(t) + (isGT ? '&amp;type=gt' : ''), { lastmod: today, changefreq: 'monthly', priority: '0.88' });
      }
    });
    cambridgeReadingDocs.forEach(item => {
      const b = item.book || item.bookNumber;
      const t = item.testNo || item.testNumber;
      const bn = Number(b);
      if (b && t && !(bn >= 12 && bn <= 21) && !readingV2Keys.has(`${b}:${t}`)) {
        pushUrl('https://ieltsmockpoint.com/cambridge-reading-test?book=' + escapeXml(b) + '&amp;test=' + escapeXml(t), { lastmod: today, changefreq: 'monthly', priority: '0.85' });
      }
    });

    // (H) Cambridge Writing Tests (Academic, Recent 2026 & GT canonical URLs)
    cambridgeWritingDocs.forEach(item => {
      const b = item.book || item.bookNumber;
      const t = item.testNo || item.testNumber;
      if (b && t) {
        const bStr = String(b).trim();
        if (bStr.toLowerCase().includes('gt')) {
          const cleanBook = bStr.replace(/\D/g, '') || bStr;
          pushUrl('https://ieltsmockpoint.com/cambridge/gt-writing/' + escapeXml(cleanBook) + '/' + escapeXml(t), { lastmod: today, changefreq: 'monthly', priority: '0.85' });
        } else {
          pushUrl('https://ieltsmockpoint.com/cambridge/writing/' + escapeXml(bStr) + '/' + escapeXml(t), { lastmod: today, changefreq: 'monthly', priority: '0.85' });
        }
      }
    });

    xml += '</urlset>';
    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.status(200).send(xml);
  } catch (error) {
    console.error("Sitemap generation error:", error);
    res.status(500).send("Error generating sitemap");
  }
});

// app.js

// ১. এটি অবশ্যই রাউটের উপরে থাকতে হবে
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ২. রাউট মাউন্ট
const evaluateRoute = require("./routes/evaluate"); // ফাইল পাথ মিলিয়ে নিন
app.use("/", evaluateRoute);

// ==========================================
// IELTS SPEAKING ROUTES
// ==========================================
app.get(["/speaking", "/speaking.html"], (req, res) => {
  res.sendFile(path.join(__dirname, "FrontPage", "Frontend", "speaking.html"));
});

app.get(["/speaking-test", "/speaking-practice"], (req, res) => {
  const sId = String(req.query.id || "").trim();
  const pageUrl = sId ? `https://ieltsmockpoint.com/speaking-test?id=${encodeURIComponent(sId)}` : "https://ieltsmockpoint.com/speaking";
  let ssr = null;
  if (sId) {
    try {
      ssr = ssrTestSeo.getSpeakingSsrSeo(require("./data/speakingTests"), sId);
    } catch (e) {}
  }
  const ssrReplacements = [];
  if (ssr && ssr.ssrHtml) {
    ssrReplacements.push({
      regex: /(<span>Start Speaking Practice<\/span>\s*<i class="bi bi-arrow-right"><\/i>\s*<\/button>)/i,
      replacement: `$1\n      ${ssr.ssrHtml}`
    });
  }
  const seo = sId ? {
    title: ssr && ssr.titleLabel
      ? `${ssrTestSeo.truncate(ssr.titleLabel, 42)} – AI Examiner | IELTS Mockpoint`
      : `IELTS Speaking Mock Test ${sId} – AI Examiner | IELTS Mockpoint`,
    description: ssr && ssr.topicSummary
      ? ssrTestSeo.truncate(`IELTS Speaking Mock Test ${sId} (${ssr.topicSummary}). Practise Part 1, 2 & 3 free with 3D AI Examiner & score.`, 156)
      : `Take IELTS Speaking Mock Test ${sId} free online with 3D British AI Voice Examiner (Part 1, Part 2 cue card & Part 3) and instant band score.`,
    canonical: pageUrl,
    h1: `IELTS Speaking Mock Test ${sId}`,
    ssrReplacements,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: ssr && ssr.titleLabel ? ssr.titleLabel : `IELTS Speaking Mock Test ${sId}`,
      learningResourceType: "Speaking Mock Test",
      isAccessibleForFree: true,
      url: pageUrl,
      hasPart: ssr && ssr.schemaParts && ssr.schemaParts.length ? ssr.schemaParts : undefined,
      provider: { "@type": "Organization", name: "IELTS Mockpoint", url: "https://ieltsmockpoint.com/" }
    }
  } : {
    canonical: pageUrl
  };
  return sendTestHtmlWithSeo(
    res,
    path.join(__dirname, "views", "speaking_engine", "speaking-test.html"),
    seo
  );
});

app.get(["/test3", "/test3.html"], (req, res) => {
  const m = String(req.query.mockNumber || "").trim();
  let label = "IELTS Full Mock Test";
  if (m) {
    if (/^Academic-UKA-FINAL-/i.test(m)) label = `Academic IELTS Mock Test ${m.replace(/^Academic-UKA-FINAL-/i, "")}`;
    else if (/^Premium-UKA-FINAL-/i.test(m)) label = `Premium IELTS Mock Test ${m.replace(/^Premium-UKA-FINAL-/i, "")}`;
    else if (/^General-UKA-FINAL-/i.test(m)) label = `GT IELTS Full Mock Test ${m.replace(/^General-UKA-FINAL-/i, "")}`;
    else if (/^cambridge-/i.test(m)) label = `Cambridge IELTS Full Mock ${m.replace(/^cambridge-/i, "")}`;
    else label = `IELTS Full Mock Test ${m}`;
  }
  const pageUrl = m ? `https://ieltsmockpoint.com/test3?mockNumber=${encodeURIComponent(m)}` : "https://ieltsmockpoint.com/mocks";
  const seo = m ? {
    title: `${label} – Free Online Exam Simulator | IELTS Mockpoint`,
    description: `Take ${label} free online in the authentic Computer-Delivered IELTS Exam Simulator (Listening, Reading & Writing) with instant band score.`,
    canonical: pageUrl,
    h1: label,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: label,
      learningResourceType: "Full IELTS Mock Exam",
      isAccessibleForFree: true,
      url: pageUrl,
      provider: { "@type": "Organization", name: "IELTS Mockpoint", url: "https://ieltsmockpoint.com/" }
    }
  } : {
    canonical: pageUrl
  };
  return sendTestHtmlWithSeo(
    res,
    path.join(__dirname, "FrontPage", "Frontend", "test3.html"),
    seo
  );
});



  // Other Modular Routes
  app.use("/admin_orgs", adminOrgsRoutes);
  app.use("/audio", audioRoutes);
  app.use("/practice-audio", pracAudioRoutes);
  app.use("/video", videoRoutes);
// robots.txt direct route
app.get("/robots.txt", (req, res) => {
  res.type("text/plain");
  res.send(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin_orgs
Disallow: /admin_superAdmin
Disallow: /authority_login
Disallow: /api/
Disallow: /auth/
Disallow: /passcode
Disallow: /passcodes
Disallow: /mock_test_generator

Sitemap: https://ieltsmockpoint.com/sitemap.xml
`);
});
  // Alias for General Training Mock URL
  app.get(["/general-training-full-mock", "/general-training-full-mock.html"], (req, res) => {
    return res.redirect(301, "/general-academic-full-mock");
  });

  // ==========================================
  // CLEAN URL FALLBACK: /mocks  ->  mocks.html serve korbe
  // (Shob route er por, tai kono existing route/auth bypass hobe na)
  // ==========================================
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (path.extname(req.path) !== "") return next();
    if (req.path.endsWith("/")) return next();

    const filePath = findStaticFile(req.path + ".html");
    if (!filePath) return next();

    return res.sendFile(filePath, (err) => {
      if (err && !res.headersSent) res.status(err.status || 500).send(err.message);
    });
  });

  // ==========================================
  // 404 NOT FOUND HANDLER (Custom Branded 404)
  // ==========================================
  app.get(["/404", "/404.html"], (req, res) => {
    return res.status(404).sendFile(path.join(__dirname, "views", "404.html"));
  });

  app.use((req, res) => {
    res.status(404);
    if (req.accepts("html")) {
      return res.sendFile(path.join(__dirname, "views", "404.html"));
    }
    if (req.accepts("json")) {
      return res.json({ error: "Not Found", status: 404 });
    }
    return res.type("txt").send("404 Not Found");
  });

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server on http://localhost:${port}`);
    // Self-ping to prevent Render from sleeping (every 8 minutes)
    const PING_INTERVAL = 8 * 60 * 1000; // 8 minutes in milliseconds
    const SERVER_URL = "https://ieltsmockpoint.com";

    setInterval(() => {
      fetch(SERVER_URL)
        .then((res) => console.log(`[Ping] Server active: Status ${res.status}`))
        .catch((err) => console.error("[Ping Error]:", err.message));
    }, PING_INTERVAL);
  });
}

start();