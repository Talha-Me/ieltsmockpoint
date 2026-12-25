

// const express = require("express");
// const router = express.Router();
// const path = require("path");
// const mongoose = require("mongoose");
// const User = require("../FrontPage/Backend/models/User");
// const TestQuestions = require("../models/testQuestion");
// const AdminNotifs = require("../models/notification_for_admin");
// const SpeakingBookings = require("../models/speaking_slots");

// const listeningPractice = require("../models/listeningPractice");
// const readingPractice = require("../models/readingPractice");
// const writingPractice = require("../models/writingPractice");
// const SystemSettings = require("../models/SystemSettings");
// const StudentTestRecord = require("../models/StudentTestRecord");
// const Account = require("../models/Account");

// // ==========================================
// // ১. ইমেজ রাউটস
// // ==========================================
// router.get("/image/premium-map-1-00", (req, res) => {
//   res.sendFile(path.join(__dirname, "../premium-images/premium-map-1.png"));
// });

// router.get("/image/premium-writing-1-00", (req, res) => {
//   res.sendFile(path.join(__dirname, "../premium-images/premium-writing-1.png"));
// });

// router.get("/image/premium-writing-2-00", (req, res) => {
//   res.sendFile(path.join(__dirname, "../premium-images/premium-writing-2.png"));
// });

// // ==========================================
// // ২. লগইন করা ইউজারের ইনফরমেশন ফেচ
// // ==========================================
// router.get("/user-data", async (req, res) => {
//   const sessionUser = req.session.user || req.session.candidate;

//   if (!sessionUser) {
//     return res.status(401).json({ message: "Unauthorized. Please login." });
//   }

//   try {
//     const user = await User.findOne({ email: sessionUser.email });
//     if (!user) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     res.json({
//       username: user.username,
//       email: user.email,
//       mockInformation: user.mockInformation || []
//     });
//   } catch (err) {
//     console.error("Error fetching user data:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// });

// // ==========================================
// // ৩. ফুল মক টেস্ট ডেটা ফেচ
// // ==========================================
// router.get("/mockTest", (req, res) => {
//   if (req.session && req.session.mock) {
//     return res.json({
//       mockNumber: req.session.mock.mockNumber,
//       plan: req.session.mock.plan || "Free",
//       listening: req.session.mock.listening,
//       reading: req.session.mock.reading,
//       writing: req.session.mock.writing,
//     });
//   }
//   res.status(400).json({ error: "No active mock test in session" });
// });

// router.get("/getListeningData", (req, res) => {
//   if (req.session && req.session.mock && req.session.mock.listening) {
//     return res.json(req.session.mock.listening);
//   }
//   res.status(400).json({ error: "No mock listening session found" });
// });

// router.get("/getReadingData", (req, res) => {
//   if (req.session && req.session.mock && req.session.mock.reading) {
//     return res.json(req.session.mock.reading);
//   }
//   res.status(400).json({ error: "No mock reading session found" });
// });

// router.get("/getWritingData", (req, res) => {
//   if (req.session && req.session.mock && req.session.mock.writing) {
//     return res.json(req.session.mock.writing);
//   }
//   res.status(400).json({ error: "No mock writing session found" });
// });

// // ==========================================
// // ৪. এক্সাম সাবমিশন ও রেজাল্ট প্রসেসিং
// // ==========================================
// router.post("/update-mock-info", async (req, res) => {
//   try {
//     const { score, mistakes, mod, writingInputs } = req.body;
//     const sessionUser = req.session.user || req.session.candidate;

//     if (!mod) {
//       return res.status(400).json({ error: "Module type is required" });
//     }

//     const currentMockId = req.session.mock ? req.session.mock.mockNumber : "Free-Mock";

//     if (!req.session.examResults) {
//       req.session.examResults = {};
//     }

//     if (mod === "listening") {
//       req.session.examResults.listening = { score, mistakes };
//     } else if (mod === "reading") {
//       req.session.examResults.reading = { score, mistakes };
//     } else if (mod === "writing") {
//       req.session.examResults.writing = { writingInputs };
//     }

//     let syncedRecordId = null;
//     const sessEmail = sessionUser && sessionUser.email ? String(sessionUser.email).toLowerCase().trim() : "";
//     if (sessEmail && sessEmail !== "guest@ieltsmockpoint.com" && currentMockId) {
//       try {
//         const user = await User.findOne({ email: sessionUser.email });

//         if (user) {
//           if (!Array.isArray(user.mockInformation)) {
//             user.mockInformation = [];
//           }

//           let mockRecord = user.mockInformation.find((obj) => obj.mockID === currentMockId);

//           if (!mockRecord) {
//             mockRecord = { mockID: currentMockId };
//             user.mockInformation.push(mockRecord);
//           }

//           if (mod === "listening") {
//             mockRecord.listening = { score, mistakes };
//           } else if (mod === "reading") {
//             mockRecord.reading = { score, mistakes };
//           } else if (mod === "writing") {
//             mockRecord.writing = { writingInputs };
//             mockRecord.completed = true;

//             if (typeof AdminNotifs !== "undefined") {
//               const newNotif = new AdminNotifs({
//                 username: user.username,
//                 mockNumber: currentMockId,
//                 time: new Date(),
//               });
//               await newNotif.save();
//             }
//           }

//           user.markModified("mockInformation");
//           await user.save();
//         }
//       } catch (err) {
//         console.error("Error saving mock info to database:", err);
//       }
//     }

//     return res.status(200).json({
//       success: true,
//       module: mod,
//       score: score !== undefined ? score : null,
//       mistakes: mistakes || [],
//       writingInputs: writingInputs || null,
//       message: "Submission successful"
//     });
//   } catch (error) {
//     console.error("Critical error in update-mock-info:", error);
//     return res.status(500).json({ error: "Internal Server Error" });
//   }
// });

// // ==========================================
// // ৫. অ্যাডমিন ভিউ ও ম্যানেজমেন্ট রাউটস
// // ==========================================
// router.get("/user-information-for-admin", (req, res) => {
//   if (req.session.user) {
//     res.json({
//       username: req.session.user.username,
//       email: req.session.user.email,
//       mockInformation: req.session.user.mockInformation,
//     });
//   } else {
//     res.status(401).send("Unauthorized");
//   }
// });

// router.get("/user-information-for-admin-better", requireAdminAuth, async (req, res) => {
//   const { email } = req.query;
//   try {
//     const user = await User.findOne({ email: email });
//     if (!user) {
//       return res.status(404).send("User not found");
//     }
//     res.json({
//       username: user.username,
//       email: user.email,
//       mockInformation: user.mockInformation,
//     });
//   } catch (err) {
//     res.status(500).send("Server error");
//   }
// });

// router.get("/notification-information-for-admin", requireAdminAuth, async (req, res) => {
//   try {
//     const notifications = await AdminNotifs.find({});
//     res.json(notifications);
//   } catch (error) {
//     console.error("Error fetching Notifications:", error);
//     res.status(500).send("Error fetching notifications");
//   }
// });

// // ==========================================
// // ৬. স্পিকিং টেস্ট বুকিং
// // ==========================================
// router.post("/add-speaking-test-booking", async (req, res) => {
//   const { username, plan, email, bookingsLeft, speaking_dates } = req.body;
//   if (!username || !email || !speaking_dates) {
//     return res.status(400).send("Missing required fields");
//   }

//   try {
//     const newBooker = new SpeakingBookings({
//       username,
//       plan: plan || "Free",
//       email,
//       bookingsLeft,
//       speaking_dates,
//     });
//     await newBooker.save();
//     res.status(200).send("Booking created successfully");
//   } catch (err) {
//     res.status(500).send("Error adding booking: " + err.message);
//   }
// });

// router.post("/update-speaking-test-booking", async (req, res) => {
//   const { email, bookingsLeft, speaking_dates } = req.body;
//   try {
//     const user = await SpeakingBookings.findOne({ email: email });
//     if (!user) {
//       return res.status(404).send("User not found");
//     }
//     user.bookingsLeft = bookingsLeft;
//     if (speaking_dates && speaking_dates.length > 0) {
//       user.speaking_dates.push({
//         testId: speaking_dates[0].testId,
//         date: speaking_dates[0].date,
//         time: speaking_dates[0].time,
//         completed: speaking_dates[0].completed,
//       });
//       user.markModified("speaking_dates");
//     }
//     await user.save();
//     res.status(200).send("Booking updated");
//   } catch (err) {
//     console.error("Error updating booking:", err);
//     res.status(500).send("Update failed");
//   }
// });

// router.get("/speaking-booking-data", async (req, res) => {
//   try {
//     const data = await SpeakingBookings.find();
//     res.json(data);
//   } catch (err) {
//     res.status(500).send("Error fetching speaking data");
//   }
// });

// // ==========================================
// // ৭. প্র্যাকটিস হাব ও ক্যামব্রিজ ডেটা রাউটস (EXACT MATCH FOR testNo & cambridge_*)
// // ==========================================
// router.get("/pracDataListening", async (req, res) => {
//   try {
//     const type = req.query.type || (req.session && req.session.type);
//     const pracNumber = req.query.pracNumber || (req.session && req.session.pracNumber);
//     const book = req.query.book || (req.session && req.session.book);
//     const test = req.query.test || (req.session && req.session.test);

//     // ১. ক্যামব্রিজ টেস্ট কুয়েরি (?book=12&test=1)
//     if (book && test) {
//       const db = mongoose.connection.db;
//       const bNum = isNaN(book) ? book : Number(book);
//       const tNum = isNaN(test) ? test : Number(test);

//       // সরাসরি cambridge_listening কালেকশন সার্চ (book এবং testNo ম্যাচ)
//       const cDoc = await db.collection("cambridge_listening").findOne({
//         $or: [
//           { book: bNum, testNo: tNum },
//           { book: String(book), testNo: String(test) },
//           { book: bNum, test: tNum },
//           { bookNumber: bNum, testNumber: tNum },
//           { bookNumber: String(book), testNumber: String(test) }
//         ]
//       });

//       if (cDoc) {
//         // ফ্রন্টএন্ড স্ক্রিপ্ট যাতে listening.questions পায় তাই ফরম্যাট নিশ্চিত করা
//         const responseData = {
//           ...cDoc,
//           type: cDoc.title || `Cambridge ${book} Test ${test}`,
//           listening: {
//             questions: cDoc.questions || [],
//             instructions: cDoc.instructions || [],
//             answers: cDoc.answers || {},
//             answerExplanations: cDoc.answerExplanations || {},
//             audioUrl: cDoc.audioUrl || "",
//             audio: cDoc.audioUrl || "",
//             partAudios: cDoc.partAudios || {}
//           }
//         };
//         return res.json(responseData);
//       }
//     }

//     // ২. সেশনে আগে থেকে থাকলে
//     if (req.session && req.session.pracListening) {
//       return res.json(req.session.pracListening);
//     }

//     // ৩. রেগুলার টপিক প্র্যাকটিস কুয়েরি
//     if (type && pracNumber) {
//       const ListeningModel = typeof listeningPractice !== "undefined" && listeningPractice
//         ? listeningPractice
//         : mongoose.model("Listening-Practice", new mongoose.Schema({}, { strict: false }), "listening-practices");

//       const dbDoc = await ListeningModel.findOne({ type, pracNumber });
//       if (dbDoc) return res.json(dbDoc);
//     }

//     res.status(404).json({ error: "No practice listening data found" });
//   } catch (err) {
//     console.error("pracDataListening error:", err);
//     res.status(500).json({ error: err.message });
//   }
// });

// router.get("/pracDataReading", async (req, res) => {
//   try {
//     const type = req.query.type || (req.session && req.session.type);
//     const pracNumber = req.query.pracNumber || (req.session && req.session.pracNumber);
//     const book = req.query.book || (req.session && req.session.book);
//     const test = req.query.test || (req.session && req.session.test);

//     // ১. ক্যামব্রিজ টেস্ট কুয়েরি
//     if (book && test) {
//       const db = mongoose.connection.db;
//       const bNum = isNaN(book) ? book : Number(book);
//       const tNum = isNaN(test) ? test : Number(test);

//       const cDoc = await db.collection("cambridge_reading").findOne({
//         $or: [
//           { book: bNum, testNo: tNum },
//           { book: String(book), testNo: String(test) },
//           { book: bNum, test: tNum },
//           { bookNumber: bNum, testNumber: tNum },
//           { bookNumber: String(book), testNumber: String(test) }
//         ]
//       });

//       if (cDoc) {
//         const responseData = {
//           ...cDoc,
//           type: cDoc.title || `Cambridge ${book} Reading Test ${test}`,
//           reading: {
//             passages: cDoc.passages || [],
//             questions: cDoc.questions || [],
//             instructions: cDoc.instructions || [],
//             answers: cDoc.answers || {},
//             answerExplanations: cDoc.answerExplanations || {}
//           }
//         };
//         return res.json(responseData);
//       }
//     }

//     if (req.session && req.session.pracReading) {
//       return res.json(req.session.pracReading);
//     }

//     if (type && pracNumber) {
//       const dbDoc = await readingPractice.findOne({ type, pracNumber });
//       if (dbDoc) return res.json(dbDoc);
//     }

//     res.status(404).json({ error: "No practice reading data found" });
//   } catch (err) {
//     console.error("pracDataReading error:", err);
//     res.status(500).json({ error: err.message });
//   }
// });

// router.get("/pracDataWriting", async (req, res) => {
//   try {
//     const type = req.query.type || (req.session && req.session.type);
//     const pracNumber = req.query.pracNumber || (req.session && req.session.pracNumber);
//     const book = req.query.book || (req.session && req.session.book);
//     const test = req.query.test || (req.session && req.session.test);

//     if (book && test) {
//       const db = mongoose.connection.db;
//       const bNum = isNaN(book) ? book : Number(book);
//       const tNum = isNaN(test) ? test : Number(test);

//       const cDoc = await db.collection("cambridgewritings").findOne({
//         $or: [
//           { book: bNum, testNo: tNum },
//           { book: String(book), testNo: String(test) },
//           { book: bNum, test: tNum },
//           { bookNumber: bNum, testNumber: tNum }
//         ]
//       });

//       if (cDoc) return res.json(cDoc);
//     }

//     if (req.session && req.session.pracWriting) {
//       return res.json(req.session.pracWriting);
//     }

//     const WritingModel = typeof writingPractice !== "undefined" && writingPractice
//       ? writingPractice
//       : mongoose.model("Writing-Practice", new mongoose.Schema({}, { strict: false }), "writing-practices");

//     if (type && pracNumber) {
//       const dbDoc = await WritingModel.findOne({ type, pracNumber });
//       if (dbDoc) return res.json(dbDoc);
//     }

//     res.status(404).json({ error: "No practice writing data found" });
//   } catch (err) {
//     console.error("pracDataWriting error:", err);
//     res.status(500).json({ error: err.message });
//   }
// });

// 
// const express = require("express");
// const router = express.Router();
// const path = require("path");
// const mongoose = require("mongoose");
// const User = require("../FrontPage/Backend/models/User");
// const TestQuestions = require("../models/testQuestion");
// const AdminNotifs = require("../models/notification_for_admin");
// const SpeakingBookings = require("../models/speaking_slots");

// const listeningPractice = require("../models/listeningPractice");
// const readingPractice = require("../models/readingPractice");
// const writingPractice = require("../models/writingPractice");
// const Account = require("../models/Account");

// // ==========================================
// // ১. ইমেজ রাউটস
// // ==========================================
// router.get("/image/premium-map-1-00", (req, res) => {
//   res.sendFile(path.join(__dirname, "../premium-images/premium-map-1.png"));
// });

// router.get("/image/premium-writing-1-00", (req, res) => {
//   res.sendFile(path.join(__dirname, "../premium-images/premium-writing-1.png"));
// });

// router.get("/image/premium-writing-2-00", (req, res) => {
//   res.sendFile(path.join(__dirname, "../premium-images/premium-writing-2.png"));
// });

// // ==========================================
// // ২. লগইন করা ইউজারের ইনফরমেশন ফেচ
// // ==========================================
// router.get("/user-data", async (req, res) => {
//   const sessionUser = req.session.user || req.session.candidate;

//   if (!sessionUser) {
//     return res.status(401).json({ message: "Unauthorized. Please login." });
//   }

//   try {
//     const user = await User.findOne({ email: sessionUser.email });
//     if (!user) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     res.json({
//       username: user.username,
//       email: user.email,
//       mockInformation: user.mockInformation || []
//     });
//   } catch (err) {
//     console.error("Error fetching user data:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// });

// // ==========================================
// // ৩. ফুল মক টেস্ট ডেটা ফেচ
// // ==========================================
// router.get("/mockTest", (req, res) => {
//   if (req.session && req.session.mock) {
//     return res.json({
//       mockNumber: req.session.mock.mockNumber,
//       plan: req.session.mock.plan || "Free",
//       listening: req.session.mock.listening,
//       reading: req.session.mock.reading,
//       writing: req.session.mock.writing,
//     });
//   }
//   res.status(400).json({ error: "No active mock test in session" });
// });

// router.get("/getListeningData", (req, res) => {
//   if (req.session && req.session.mock && req.session.mock.listening) {
//     return res.json(req.session.mock.listening);
//   }
//   res.status(400).json({ error: "No mock listening session found" });
// });

// router.get("/getReadingData", (req, res) => {
//   if (req.session && req.session.mock && req.session.mock.reading) {
//     return res.json(req.session.mock.reading);
//   }
//   res.status(400).json({ error: "No mock reading session found" });
// });

// router.get("/getWritingData", (req, res) => {
//   if (req.session && req.session.mock && req.session.mock.writing) {
//     return res.json(req.session.mock.writing);
//   }
//   res.status(400).json({ error: "No mock writing session found" });
// });

// // ==========================================
// // ৪. এক্সাম সাবমিশন ও রেজাল্ট প্রসেসিং
// // ==========================================
// router.post("/update-mock-info", async (req, res) => {
//   try {
//     const { score, mistakes, mod, writingInputs } = req.body;
//     const sessionUser = req.session.user || req.session.candidate;

//     if (!mod) {
//       return res.status(400).json({ error: "Module type is required" });
//     }

//     const currentMockId = req.session.mock ? req.session.mock.mockNumber : "Free-Mock";

//     if (!req.session.examResults) {
//       req.session.examResults = {};
//     }

//     if (mod === "listening") {
//       req.session.examResults.listening = { score, mistakes };
//     } else if (mod === "reading") {
//       req.session.examResults.reading = { score, mistakes };
//     } else if (mod === "writing") {
//       req.session.examResults.writing = { writingInputs };
//     }

//     let syncedRecordId = null;
//     const sessEmail = sessionUser && sessionUser.email ? String(sessionUser.email).toLowerCase().trim() : "";
//     if (sessEmail && sessEmail !== "guest@ieltsmockpoint.com" && currentMockId) {
//       try {
//         const user = await User.findOne({ email: sessionUser.email });

//         if (user) {
//           if (!Array.isArray(user.mockInformation)) {
//             user.mockInformation = [];
//           }

//           let mockRecord = user.mockInformation.find((obj) => obj.mockID === currentMockId);

//           if (!mockRecord) {
//             mockRecord = { mockID: currentMockId };
//             user.mockInformation.push(mockRecord);
//           }

//           if (mod === "listening") {
//             mockRecord.listening = { score, mistakes };
//           } else if (mod === "reading") {
//             mockRecord.reading = { score, mistakes };
//           } else if (mod === "writing") {
//             mockRecord.writing = { writingInputs };
//             mockRecord.completed = true;

//             if (typeof AdminNotifs !== "undefined") {
//               const newNotif = new AdminNotifs({
//                 username: user.username,
//                 mockNumber: currentMockId,
//                 time: new Date(),
//               });
//               await newNotif.save();
//             }
//           }

//           user.markModified("mockInformation");
//           await user.save();
//         }
//       } catch (err) {
//         console.error("Error saving mock info to database:", err);
//       }
//     }

//     return res.status(200).json({
//       success: true,
//       module: mod,
//       score: score !== undefined ? score : null,
//       mistakes: mistakes || [],
//       writingInputs: writingInputs || null,
//       message: "Submission successful"
//     });
//   } catch (error) {
//     console.error("Critical error in update-mock-info:", error);
//     return res.status(500).json({ error: "Internal Server Error" });
//   }
// });

// // ==========================================
// // ৫. অ্যাডমিন ভিউ ও ম্যানেজমেন্ট রাউটস
// // ==========================================
// router.get("/user-information-for-admin", (req, res) => {
//   if (req.session.user) {
//     res.json({
//       username: req.session.user.username,
//       email: req.session.user.email,
//       mockInformation: req.session.user.mockInformation,
//     });
//   } else {
//     res.status(401).send("Unauthorized");
//   }
// });

// router.get("/user-information-for-admin-better", requireAdminAuth, async (req, res) => {
//   const { email } = req.query;
//   try {
//     const user = await User.findOne({ email: email });
//     if (!user) {
//       return res.status(404).send("User not found");
//     }
//     res.json({
//       username: user.username,
//       email: user.email,
//       mockInformation: user.mockInformation,
//     });
//   } catch (err) {
//     res.status(500).send("Server error");
//   }
// });

// router.get("/notification-information-for-admin", requireAdminAuth, async (req, res) => {
//   try {
//     const notifications = await AdminNotifs.find({});
//     res.json(notifications);
//   } catch (error) {
//     console.error("Error fetching Notifications:", error);
//     res.status(500).send("Error fetching notifications");
//   }
// });

// // ==========================================
// // ৬. স্পিকিং টেস্ট বুকিং
// // ==========================================
// router.post("/add-speaking-test-booking", async (req, res) => {
//   const { username, plan, email, bookingsLeft, speaking_dates } = req.body;
//   if (!username || !email || !speaking_dates) {
//     return res.status(400).send("Missing required fields");
//   }

//   try {
//     const newBooker = new SpeakingBookings({
//       username,
//       plan: plan || "Free",
//       email,
//       bookingsLeft,
//       speaking_dates,
//     });
//     await newBooker.save();
//     res.status(200).send("Booking created successfully");
//   } catch (err) {
//     res.status(500).send("Error adding booking: " + err.message);
//   }
// });

// router.post("/update-speaking-test-booking", async (req, res) => {
//   const { email, bookingsLeft, speaking_dates } = req.body;
//   try {
//     const user = await SpeakingBookings.findOne({ email: email });
//     if (!user) {
//       return res.status(404).send("User not found");
//     }
//     user.bookingsLeft = bookingsLeft;
//     if (speaking_dates && speaking_dates.length > 0) {
//       user.speaking_dates.push({
//         testId: speaking_dates[0].testId,
//         date: speaking_dates[0].date,
//         time: speaking_dates[0].time,
//         completed: speaking_dates[0].completed,
//       });
//       user.markModified("speaking_dates");
//     }
//     await user.save();
//     res.status(200).send("Booking updated");
//   } catch (err) {
//     console.error("Error updating booking:", err);
//     res.status(500).send("Update failed");
//   }
// });

// router.get("/speaking-booking-data", async (req, res) => {
//   try {
//     const data = await SpeakingBookings.find();
//     res.json(data);
//   } catch (err) {
//     res.status(500).send("Error fetching speaking data");
//   }
// });

// // ==========================================
// // ৭. প্র্যাকটিস হাব ও ক্যামব্রিজ ডেটা রাউটস (EXACT MATCH FOR testNo & cambridge_*)
// // ==========================================
// router.get("/pracDataListening", async (req, res) => {
//   try {
//     const type = req.query.type || (req.session && req.session.type);
//     const pracNumber = req.query.pracNumber || (req.session && req.session.pracNumber);
//     const book = req.query.book || (req.session && req.session.book);
//     const test = req.query.test || (req.session && req.session.test);

//     // ১. ক্যামব্রিজ টেস্ট কুয়েরি (?book=12&test=1)
//     if (book && test) {
//       const db = mongoose.connection.db;
//       const bNum = isNaN(book) ? book : Number(book);
//       const tNum = isNaN(test) ? test : Number(test);

//       // সরাসরি cambridge_listening কালেকশন সার্চ (book এবং testNo ম্যাচ)
//       const cDoc = await db.collection("cambridge_listening").findOne({
//         $or: [
//           { book: bNum, testNo: tNum },
//           { book: String(book), testNo: String(test) },
//           { book: bNum, test: tNum },
//           { bookNumber: bNum, testNumber: tNum },
//           { bookNumber: String(book), testNumber: String(test) }
//         ]
//       });

//       if (cDoc) {
//         // ফ্রন্টএন্ড স্ক্রিপ্ট যাতে listening.questions পায় তাই ফরম্যাট নিশ্চিত করা
//         const responseData = {
//           ...cDoc,
//           type: cDoc.title || `Cambridge ${book} Test ${test}`,
//           listening: {
//             questions: cDoc.questions || [],
//             instructions: cDoc.instructions || [],
//             answers: cDoc.answers || {},
//             answerExplanations: cDoc.answerExplanations || {},
//             audioUrl: cDoc.audioUrl || "",
//             audio: cDoc.audioUrl || "",
//             partAudios: cDoc.partAudios || {}
//           }
//         };
//         return res.json(responseData);
//       }
//     }

//     // ২. সেশনে আগে থেকে থাকলে
//     if (req.session && req.session.pracListening) {
//       return res.json(req.session.pracListening);
//     }

//     // ৩. রেগুলার টপিক প্র্যাকটিস কুয়েরি
//     if (type && pracNumber) {
//       const ListeningModel = typeof listeningPractice !== "undefined" && listeningPractice
//         ? listeningPractice
//         : mongoose.model("Listening-Practice", new mongoose.Schema({}, { strict: false }), "listening-practices");

//       const dbDoc = await ListeningModel.findOne({ type, pracNumber });
//       if (dbDoc) return res.json(dbDoc);
//     }

//     res.status(404).json({ error: "No practice listening data found" });
//   } catch (err) {
//     console.error("pracDataListening error:", err);
//     res.status(500).json({ error: err.message });
//   }
// });

// router.get("/pracDataReading", async (req, res) => {
//   try {
//     const type = req.query.type || (req.session && req.session.type);
//     const pracNumber = req.query.pracNumber || (req.session && req.session.pracNumber);
//     const book = req.query.book || (req.session && req.session.book);
//     const test = req.query.test || (req.session && req.session.test);

//     // ১. ক্যামব্রিজ টেস্ট কুয়েরি
//     if (book && test) {
//       const db = mongoose.connection.db;
//       const bNum = isNaN(book) ? book : Number(book);
//       const tNum = isNaN(test) ? test : Number(test);

//       const cDoc = await db.collection("cambridge_reading").findOne({
//         $or: [
//           { book: bNum, testNo: tNum },
//           { book: String(book), testNo: String(test) },
//           { book: bNum, test: tNum },
//           { bookNumber: bNum, testNumber: tNum },
//           { bookNumber: String(book), testNumber: String(test) }
//         ]
//       });

//       if (cDoc) {
//         const responseData = {
//           ...cDoc,
//           type: cDoc.title || `Cambridge ${book} Reading Test ${test}`,
//           reading: {
//             passages: cDoc.passages || [],
//             questions: cDoc.questions || [],
//             instructions: cDoc.instructions || [],
//             answers: cDoc.answers || {},
//             answerExplanations: cDoc.answerExplanations || {}
//           }
//         };
//         return res.json(responseData);
//       }
//     }

//     if (req.session && req.session.pracReading) {
//       return res.json(req.session.pracReading);
//     }

//     if (type && pracNumber) {
//       const dbDoc = await readingPractice.findOne({ type, pracNumber });
//       if (dbDoc) return res.json(dbDoc);
//     }

//     res.status(404).json({ error: "No practice reading data found" });
//   } catch (err) {
//     console.error("pracDataReading error:", err);
//     res.status(500).json({ error: err.message });
//   }
// });

// router.get("/pracDataWriting", async (req, res) => {
//   try {
//     const type = req.query.type || (req.session && req.session.type);
//     const pracNumber = req.query.pracNumber || (req.session && req.session.pracNumber);
//     const book = req.query.book || (req.session && req.session.book);
//     const test = req.query.test || (req.session && req.session.test);

//     if (book && test) {
//       const db = mongoose.connection.db;
//       const bNum = isNaN(book) ? book : Number(book);
//       const tNum = isNaN(test) ? test : Number(test);

//       const cDoc = await db.collection("cambridgewritings").findOne({
//         $or: [
//           { book: bNum, testNo: tNum },
//           { book: String(book), testNo: String(test) },
//           { book: bNum, test: tNum },
//           { bookNumber: bNum, testNumber: tNum }
//         ]
//       });

//       if (cDoc) return res.json(cDoc);
//     }

//     if (req.session && req.session.pracWriting) {
//       return res.json(req.session.pracWriting);
//     }

//     const WritingModel = typeof writingPractice !== "undefined" && writingPractice
//       ? writingPractice
//       : mongoose.model("Writing-Practice", new mongoose.Schema({}, { strict: false }), "writing-practices");

//     if (type && pracNumber) {
//       const dbDoc = await WritingModel.findOne({ type, pracNumber });
//       if (dbDoc) return res.json(dbDoc);
//     }

//     res.status(404).json({ error: "No practice writing data found" });
//   } catch (err) {
//     console.error("pracDataWriting error:", err);
//     res.status(500).json({ error: err.message });
//   }
// });

// 
// ==========================================
// SYSTEM SETTINGS & ACCESS CONTROL PHASES
// ==========================================
// router.get("/system-settings", async (req, res) => {
//   try {
//     let settings = await SystemSettings.findOne({ key: "global_config" });
//     if (!settings) {
//       settings = await SystemSettings.create({
//         key: "global_config",
//         currentPhase: 1,
//         freeFullMocksCount: 1,
//         freePartsPerTest: 1,
//         freeQuestionTypesPerTest: 1,
//         freePracticeHubSets: 3,
//         freeAiWritingPerDay: 1,
//         loginReminderEnabled: true,
//         cambridgeAlwaysFree: true
//       });
//     }
//     return res.json({ success: true, settings });
//   } catch (err) {
//     console.error("Error fetching system settings:", err);
//     return res.status(500).json({ error: "Failed to fetch settings" });
//   }
// });

// router.post("/admin/system-settings", async (req, res) => {
//   try {
//     const {
//       currentPhase,
//       freeFullMocksCount,
//       freePartsPerTest,
//       freeQuestionTypesPerTest,
//       freePracticeHubSets,
//       freeAiWritingPerDay,
//       loginReminderEnabled,
//       cambridgeAlwaysFree
//     } = req.body;

//     let settings = await SystemSettings.findOne({ key: "global_config" });
//     if (!settings) {
//       settings = new SystemSettings({ key: "global_config" });
//     }

//     if (currentPhase !== undefined) settings.currentPhase = Number(currentPhase);
//     if (freeFullMocksCount !== undefined) settings.freeFullMocksCount = Number(freeFullMocksCount);
//     if (freePartsPerTest !== undefined) settings.freePartsPerTest = Number(freePartsPerTest);
//     if (freeQuestionTypesPerTest !== undefined) settings.freeQuestionTypesPerTest = Number(freeQuestionTypesPerTest);
//     if (freePracticeHubSets !== undefined) settings.freePracticeHubSets = Number(freePracticeHubSets);
//     if (freeAiWritingPerDay !== undefined) settings.freeAiWritingPerDay = Number(freeAiWritingPerDay);
//     if (loginReminderEnabled !== undefined) settings.loginReminderEnabled = Boolean(loginReminderEnabled);
//     if (cambridgeAlwaysFree !== undefined) settings.cambridgeAlwaysFree = Boolean(cambridgeAlwaysFree);

//     await settings.save();
//     return res.json({ success: true, message: "System settings saved successfully!", settings });
//   } catch (err) {
//     console.error("Error updating system settings:", err);
//     return res.status(500).json({ error: "Failed to update settings" });
//   }
// });

// ==========================================
// STUDENT ADVANCED DASHBOARD APIS
// ==========================================
// router.get("/student/dashboard-data", async (req, res) => {
//   const sessionUser = req.session.user || req.session.candidate;
//   if (!sessionUser || !sessionUser.email) {
//     return res.status(401).json({ success: false, message: "Please log in to view dashboard" });
//   }

//   const userEmail = sessionUser.email.toLowerCase().trim();

//   try {
//     const records = await StudentTestRecord.find({ userEmail }).sort({ completedAt: -1 }).lean();
//     const userDoc = await User.findOne({ email: userEmail }).lean();
//     const accountDoc = await Account.findOne({ email: userEmail }).lean();

//     const allMocks = [];
//     if (userDoc && Array.isArray(userDoc.mockInformation)) {
//       userDoc.mockInformation.forEach((m, idx) => {
//         allMocks.push({
//           source: "mockInformation",
//           mockID: m.mockID || "Mock-" + (idx + 1),
//           listening: m.listening || null,
//           reading: m.reading || null,
//           writing: m.writing || null,
//           completed: m.completed || false,
//           date: m.date || userDoc.updatedAt || new Date()
//         });
//       });
//     }

//     const history = records.map(r => ({
//       id: r._id,
//       testType: r.testType,
//       testId: r.testId,
//       title: r.title,
//       listeningScore: r.listeningScore,
//       readingScore: r.readingScore,
//       writingScore: r.writingScore,
//       listeningBand: r.listeningBand,
//       readingBand: r.readingBand,
//       writingBand: r.writingBand,
//       overallBand: r.overallBand,
//       totalWords: r.totalWords,
//       completedAt: r.completedAt
//     }));

//     let lSum = 0, lCount = 0;
//     let rSum = 0, rCount = 0;
//     let wSum = 0, wCount = 0;

//     history.forEach(h => {
//       if (h.listeningBand) { lSum += h.listeningBand; lCount++; }
//       if (h.readingBand) { rSum += h.readingBand; rCount++; }
//       if (h.writingBand) { wSum += h.writingBand; wCount++; }
//     });

//     allMocks.forEach(m => {
//       if (m.listening && typeof m.listening.score === "number") {
//         const b = Math.min(9, Math.max(3, +(m.listening.score / 4.4).toFixed(1)));
//         lSum += b; lCount++;
//       }
//       if (m.reading && typeof m.reading.score === "number") {
//         const b = Math.min(9, Math.max(3, +(m.reading.score / 4.4).toFixed(1)));
//         rSum += b; rCount++;
//       }
//     });

//     const avgL = lCount > 0 ? +(lSum / lCount).toFixed(1) : 0;
//     const avgR = rCount > 0 ? +(rSum / rCount).toFixed(1) : 0;
//     const avgW = wCount > 0 ? +(wSum / wCount).toFixed(1) : 0;

//     const avgModules = [avgL, avgR, avgW].filter(x => x > 0);
//     let overallAvg = 0;
//     if (avgModules.length > 0) {
//       const rawAvg = avgModules.reduce((a, b) => a + b, 0) / avgModules.length;
//       const fl = Math.floor(rawAvg);
//       const rem = rawAvg - fl;
//       if (rem < 0.25) overallAvg = fl;
//       else if (rem < 0.75) overallAvg = fl + 0.5;
//       else overallAvg = fl + 1.0;
//     }

//     return res.json({
//       success: true,
//       user: {
//         name: accountDoc?.name || userDoc?.name || sessionUser.name || "Candidate",
//         email: userEmail,
//         avatar: accountDoc?.avatar || "",
//         targetBand: accountDoc?.targetBand || 7.5,
//         memberSince: accountDoc?.createdAt || userDoc?.createdAt || new Date()
//       },
//       stats: {
//         totalTestsTaken: history.length + allMocks.length,
//         avgListeningBand: avgL,
//         avgReadingBand: avgR,
//         avgWritingBand: avgW,
//         overallBand: overallAvg
//       },
//       history,
//       allMocks
//     });
//   } catch (err) {
//     console.error("Dashboard data error:", err);
//     return res.status(500).json({ error: "Failed to load dashboard data" });
//   }
// });

// router.post("/student/record-test", async (req, res) => {
//   const sessionUser = req.session.user || req.session.candidate;
//   if (!sessionUser || !sessionUser.email) {
//     return res.status(401).json({ success: false, message: "Please log in to record test" });
//   }

//   try {
//     const userEmail = sessionUser.email.toLowerCase().trim();
//     const {
//       testType,
//       testId,
//       title,
//       listeningScore,
//       readingScore,
//       writingScore,
//       listeningBand,
//       readingBand,
//       writingBand,
//       overallBand,
//       totalWords,
//       writingTask1Feedback,
//       writingTask2Feedback,
//       mistakes,
//       answers
//     } = req.body;

//     const record = await StudentTestRecord.create({
//       userEmail,
//       userId: sessionUser.id || null,
//       testType: testType || "full-mock",
//       testId: testId || "",
//       title: title || "IELTS Mock Test",
//       listeningScore: listeningScore !== undefined ? listeningScore : null,
//       readingScore: readingScore !== undefined ? readingScore : null,
//       writingScore: writingScore !== undefined ? writingScore : null,
//       listeningBand: listeningBand !== undefined ? listeningBand : null,
//       readingBand: readingBand !== undefined ? readingBand : null,
//       writingBand: writingBand !== undefined ? writingBand : null,
//       overallBand: overallBand !== undefined ? overallBand : null,
//       totalWords: totalWords !== undefined ? totalWords : null,
//       writingTask1Feedback: writingTask1Feedback || null,
//       writingTask2Feedback: writingTask2Feedback || null,
//       mistakes: mistakes || {},
//       answers: answers || {}
//     });

//     return res.json({ success: true, recordId: record._id });
//   } catch (err) {
//     console.error("Error recording test:", err);
//     return res.status(500).json({ error: "Failed to record test" });
//   }
// });

// module.exports = router;



const express = require("express");
const router = express.Router();

const SystemSettings = require("../models/SystemSettings");
const StudentTestRecord = require("../models/StudentTestRecord");
const Account = require("../models/Account");
const GuestTestAttempt = require("../models/GuestTestAttempt");
const DailyAiUsage = require("../models/DailyAiUsage");

const path = require("path");
const mongoose = require("mongoose");
const User = require("../models/User")
const TestQuestions = require("../models/testQuestion");
const AdminNotifs = require("../models/notification_for_admin");
const SpeakingBookings = require("../models/speaking_slots");

const listeningPractice = require("../models/listeningPractice");
const readingPractice = require("../models/readingPractice");
const writingPractice = require("../models/writingPractice");

// ==========================================
// ১. ইমেজ রাউটস
// ==========================================
router.get("/image/premium-map-1-00", (req, res) => {
  res.sendFile(path.join(__dirname, "../premium-images/premium-map-1.png"));
});

router.get("/image/premium-writing-1-00", (req, res) => {
  res.sendFile(path.join(__dirname, "../premium-images/premium-writing-1.png"));
});

router.get("/image/premium-writing-2-00", (req, res) => {
  res.sendFile(path.join(__dirname, "../premium-images/premium-writing-2.png"));
});

// ==========================================
// ২. লগইন করা ইউজারের ইনফরমেশন ফেচ
// ==========================================
router.get("/user-data", async (req, res) => {
  const sessionUser = req.session.user || req.session.candidate;

  if (!sessionUser) {
    return res.status(401).json({ message: "Unauthorized. Please login." });
  }

  try {
    const user = await User.findOne({ email: sessionUser.email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      username: user.username,
      email: user.email,
      mockInformation: user.mockInformation || []
    });
  } catch (err) {
    console.error("Error fetching user data:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ==========================================
// ৩. ফুল মক টেস্ট ডেটা ফেচ (test-questions কালেকশন)
// ==========================================
router.get("/mockTest", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    const mockID = req.query.mockID || (req.session && req.session.mock && req.session.mock.mockNumber);

    if (mockID) {
      const mockDoc = await TestQuestions.findOne({
        $or: [
          { mockNumber: mockID },
          { mockNumber: String(mockID).trim() }
        ]
      }).lean();

      if (mockDoc) {
        if (req.session) {
          req.session.mock = {
            mockNumber: mockDoc.mockNumber,
            plan: mockDoc.plan || "Free",
            listening: mockDoc.listening,
            reading: mockDoc.reading,
            writing: mockDoc.writing,
          };
        }
        return res.json({
          mockNumber: mockDoc.mockNumber,
          plan: mockDoc.plan || "Free",
          listening: mockDoc.listening,
          reading: mockDoc.reading,
          writing: mockDoc.writing,
        });
      }
    }

    if (req.session && req.session.mock) {
      return res.json({
        mockNumber: req.session.mock.mockNumber,
        plan: req.session.mock.plan || "Free",
        listening: req.session.mock.listening,
        reading: req.session.mock.reading,
        writing: req.session.mock.writing,
      });
    }

    res.status(400).json({ error: "No active mock test in session or query" });
  } catch (err) {
    console.error("Error in /mockTest:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/getListeningData", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    const queryMockId = req.query.mockID ? String(req.query.mockID).trim() : "";
    const mockID = queryMockId || (req.session && req.session.mock && req.session.mock.mockNumber);
    if (queryMockId) {
      const mockDoc = await TestQuestions.findOne({ mockNumber: queryMockId }).lean();
      if (mockDoc && mockDoc.listening) {
        return res.json(mockDoc.listening);
      }
    }
    if (req.session && req.session.mock && req.session.mock.listening) {
      return res.json(req.session.mock.listening);
    }
    if (mockID) {
      const mockDoc = await TestQuestions.findOne({ mockNumber: mockID }).lean();
      if (mockDoc && mockDoc.listening) {
        return res.json(mockDoc.listening);
      }
    }
    res.status(400).json({ error: "No mock listening session found" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/getReadingData", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    const queryMockId = req.query.mockID ? String(req.query.mockID).trim() : "";
    const mockID = queryMockId || (req.session && req.session.mock && req.session.mock.mockNumber);
    if (queryMockId) {
      const mockDoc = await TestQuestions.findOne({ mockNumber: queryMockId }).lean();
      if (mockDoc && mockDoc.reading) {
        return res.json(mockDoc.reading);
      }
    }
    if (req.session && req.session.mock && req.session.mock.reading) {
      return res.json(req.session.mock.reading);
    }
    if (mockID) {
      const mockDoc = await TestQuestions.findOne({ mockNumber: mockID }).lean();
      if (mockDoc && mockDoc.reading) {
        return res.json(mockDoc.reading);
      }
    }
    res.status(400).json({ error: "No mock reading session found" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/getWritingData", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    const queryMockId = req.query.mockID ? String(req.query.mockID).trim() : "";
    const mockID = queryMockId || (req.session && req.session.mock && req.session.mock.mockNumber);
    if (queryMockId) {
      const mockDoc = await TestQuestions.findOne({ mockNumber: queryMockId }).lean();
      if (mockDoc && mockDoc.writing) {
        return res.json(mockDoc.writing);
      }
    }
    if (req.session && req.session.mock && req.session.mock.writing) {
      return res.json(req.session.mock.writing);
    }
    if (mockID) {
      const mockDoc = await TestQuestions.findOne({ mockNumber: mockID }).lean();
      if (mockDoc && mockDoc.writing) {
        return res.json(mockDoc.writing);
      }
    }
    res.status(400).json({ error: "No mock writing session found" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ==========================================
// 3B. CAMBRIDGE V2 ADAPTER FOR FULL MOCK (GT / GENERAL)
// ==========================================
function injectNumberedBlanks(str, idList, state) {
  return String(str || "").replace(/\[blank\]/gi, () => {
    const qid = idList[state.idx++];
    return qid !== undefined ? `[blank:${qid}]` : "[blank]";
  });
}

function numToLetter(val) {
  const n = parseInt(String(val || "").trim(), 10);
  if (n >= 1 && n <= 26) return String.fromCharCode(64 + n);
  return String(val || "").trim().toUpperCase();
}

function adaptFullMockListeningToV2(mockDoc) {
  const l = mockDoc.listening || {};
  const instrList = Array.isArray(l.instructions) ? l.instructions : [];
  const rawQuestions = Array.isArray(l.questions) ? l.questions : [];
  const questionGroups = [];
  const mcqNumIds = [];

  rawQuestions.forEach((q, gIdx) => {
    const part = Number(q.part) || 1;
    const flatIds = (Array.isArray(q.id) ? q.id : []).flat().map(Number).filter(n => !isNaN(n));
    const qStart = flatIds.length ? Math.min(...flatIds) : 1;
    const qEnd = flatIds.length ? Math.max(...flatIds) : qStart;
    const instrEntry = instrList.find(ins => Number(ins.group) === Number(q.group)) || instrList[gIdx];
    const instruction = (instrEntry && instrEntry.instruction) || q.instruction || "";
    const title = qStart === qEnd ? `Question ${qStart}` : `Questions ${qStart}-${qEnd}`;
    const t = String(q.type || "note-completion").toLowerCase();

    if (t === "mcq-updated" || t === "mcq") {
      flatIds.forEach(id => mcqNumIds.push(id));
      const items = (q.questions || []).map((qText, i) => ({
        id: q.id[i],
        question: qText,
        options: ((q.options && q.options[i]) || []).map((optText, oi) => ({
          letter: String.fromCharCode(65 + oi),
          text: String(optText || "")
        }))
      }));
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "mcq-one-choice",
        title, instruction, ids: flatIds, questionIds: flatIds, items
      });
    } else if (t === "mcq-two-choice-updated" || t === "mcq-two-choice") {
      flatIds.forEach(id => mcqNumIds.push(id));
      const pairs = Array.isArray(q.id[0]) ? q.id : [q.id];
      pairs.forEach((pairIds, pi) => {
        const promptText = Array.isArray(q.questions?.[pi]) ? q.questions[pi][0] : (q.questions?.[pi] || q.text || "");
        const optsArr = (Array.isArray(q.options?.[0]) ? q.options[pi] : q.options) || [];
        questionGroups.push({
          part, groupNumber: (q.group || (gIdx + 1)) + (pi * 0.1), type: "two-choice-checkbox",
          title: `Questions ${pairIds[0]}-${pairIds[1]}`, instruction,
          ids: pairIds, questionIds: pairIds, prompt: promptText,
          options: optsArr.map((optText, oi) => ({
            letter: String.fromCharCode(65 + oi),
            text: String(optText || "")
          }))
        });
      });
    } else if (t === "sentence-completion") {
      const state = { idx: 0 };
      const sentences = (q.sentences || []).map(s => injectNumberedBlanks(s, flatIds, state));
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "sentence-completion",
        title, instruction, ids: flatIds, questionIds: flatIds, sentences
      });
    } else if (t === "table-completion") {
      const state = { idx: 0 };
      const rows = (Array.isArray(q.cells) ? q.cells : (q.table || [])).map(row =>
        (Array.isArray(row) ? row : [row]).map(cell => injectNumberedBlanks(cell, flatIds, state))
      );
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "table-completion",
        title, instruction, ids: flatIds, questionIds: flatIds,
        tableData: { headers: [], rows }
      });
    } else if (t === "feature-matching" || t === "matching-drag-drop" || t === "matching-information") {
      const opts = (q.options || []).map((optText, oi) => ({
        letter: (q.paragraphs && q.paragraphs[oi]) || String.fromCharCode(65 + oi),
        text: String(optText || "")
      }));
      const items = (q.features || q.information || []).map((label, i) => ({
        id: flatIds[i], label: String(label || "")
      }));
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "matching-drag-drop",
        title, instruction, ids: flatIds, questionIds: flatIds,
        boxTitle: "Options", options: opts, items
      });
    } else if (t === "flowchart") {
      const opts = (q.options || []).map((optText, oi) => ({
        letter: String.fromCharCode(65 + oi), text: String(optText || "")
      }));
      const steps = (q.questions || []).map((st, i) => `${st} [blank:${flatIds[i]}]`);
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "flow-chart-matching",
        title, instruction, ids: flatIds, questionIds: flatIds, steps, options: opts
      });
    } else {
      // note-completion / form-completion default
      const state = { idx: 0 };
      const subheadings = Array.isArray(q.subheadings) ? q.subheadings : [""];
      const sections = subheadings.map((sub, si) => ({
        subheading: sub || "",
        points: ((q.paragraphs && q.paragraphs[si]) || []).map(p => injectNumberedBlanks(p, flatIds, state))
      }));
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "note-completion",
        title, instruction, heading: q.heading || "",
        ids: flatIds, questionIds: flatIds, sections
      });
    }
  });

  const v2Answers = {};
  const mcqSet = new Set(mcqNumIds);
  Object.entries(l.answers || {}).forEach(([k, v]) => {
    const arr = Array.isArray(v) ? v : [v];
    if (mcqSet.has(Number(k))) {
      const letters = arr.map(numToLetter).filter(Boolean);
      v2Answers[k] = letters.length > 1 ? letters : (letters[0] || "");
    } else {
      v2Answers[k] = arr.join(" / ");
    }
  });

  return {
    mockNumber: mockDoc.mockNumber,
    title: mockDoc.mockNumber.replace(/^General-UKA-FINAL-/i, "General IELTS Mock "),
    isGeneralTraining: true,
    testType: "GT",
    audioUrl: l.audioUrl || (l.partAudios && l.partAudios["1"]) || "",
    partAudios: l.partAudios || {},
    questionGroups,
    answers: v2Answers,
    transcripts: l.transcript || {},
    explanations: l.explanations || [],
    _mcqNumIds: mcqNumIds
  };
}

function adaptFullMockReadingToV2(mockDoc) {
  const r = mockDoc.reading || {};
  const instrList = Array.isArray(r.instructions) ? r.instructions : [];
  const rawQuestions = Array.isArray(r.questions) ? r.questions : [];

  const passages = (r.passages || []).map((p, idx) => {
    const partNum = Number(p.part) || (idx + 1);
    const paraTitles = Array.isArray(p.paragraphs) ? p.paragraphs : [];
    const contents = Array.isArray(p["paragraph-content"]) ? p["paragraph-content"] : [];
    const isLetteredParas = paraTitles.length > 0 && paraTitles.every(lbl => /^[A-Z]$/.test(String(lbl || "").trim()));

    const paragraphContent = [];
    paraTitles.forEach((lbl, pi) => {
      const rawBody = contents[pi];
      const bodyArr = Array.isArray(rawBody) ? rawBody : (rawBody ? [rawBody] : []);
      if (isLetteredParas) {
        paragraphContent.push({ label: String(lbl).trim(), text: bodyArr.join("\n\n") });
      } else {
        bodyArr.forEach((paraText, subIdx) => {
          paragraphContent.push({
            heading: subIdx === 0 ? String(lbl || "") : "",
            text: String(paraText || "")
          });
        });
      }
    });

    return {
      part: partNum,
      title: String(p.title || `Section ${partNum}`).replace(/^=+\s*|\s*=+$/g, "").trim(),
      noParagraphLetters: !isLetteredParas,
      paragraphContent
    };
  });

  const questionGroups = [];
  const mcqNumIds = [];

  rawQuestions.forEach((q, gIdx) => {
    const part = Number(q.part) || 1;
    const flatIds = (Array.isArray(q.id) ? q.id : []).flat().map(Number).filter(n => !isNaN(n));
    const qStart = flatIds.length ? Math.min(...flatIds) : 1;
    const qEnd = flatIds.length ? Math.max(...flatIds) : qStart;
    const instrEntry = instrList.find(ins => Number(ins.group) === Number(q.group)) || instrList[gIdx];
    const instruction = (instrEntry && instrEntry.instruction) || q.instruction || "";
    const title = qStart === qEnd ? `Question ${qStart}` : `Questions ${qStart}-${qEnd}`;
    const t = String(q.type || "").toLowerCase();

    if (t === "matching-information") {
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "matching-matrix",
        title, instruction, questionIds: flatIds,
        columns: q.paragraphs || ["A", "B", "C", "D", "E", "F", "G"],
        items: (q.information || []).map((txt, i) => ({ id: flatIds[i], text: txt }))
      });
    } else if (t === "feature-matching-drag-drop" || t === "feature-matching" || t === "matching-drag-drop") {
      const opts = (q.options || []).map((optText, oi) => ({
        letter: String.fromCharCode(65 + oi),
        text: String(optText || "")
      }));
      const items = (q.features || q.statements || q.information || []).map((txt, i) => ({
        id: flatIds[i], label: String(txt || "")
      }));
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "matching-drag-drop",
        title, instruction, questionIds: flatIds,
        boxTitle: "List of Options", options: opts, items
      });
    } else if (t === "matching-table-container") {
      const cols = q.paragraphs || ["A", "B", "C"];
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "name-matching-matrix",
        title, instruction, questionIds: flatIds,
        columns: cols,
        items: (q.information || []).map((txt, i) => ({ id: flatIds[i], text: txt }))
      });
    } else if (t === "t/f/ng" || t === "y/n/ng") {
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1),
        type: t === "y/n/ng" ? "yes-no-not-given" : "true-false-not-given",
        title, instruction, questionIds: flatIds,
        items: (q.questions || []).map((txt, i) => ({ id: flatIds[i], text: txt }))
      });
    } else if (t === "sentence-completion") {
      const state = { idx: 0 };
      const sentences = (q.sentences || []).map(s => injectNumberedBlanks(s, flatIds, state));
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "sentence-completion",
        title, instruction, questionIds: flatIds, sentences
      });
    } else if (t === "note-completion") {
      const state = { idx: 0 };
      const subheadings = Array.isArray(q.subheadings) ? q.subheadings : [""];
      const sections = subheadings.map((sub, si) => ({
        subheading: sub || "",
        points: ((q.paragraphs && q.paragraphs[si]) || []).map(pt => injectNumberedBlanks(pt, flatIds, state))
      }));
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "note-completion",
        title, instruction, heading: q.heading || "", questionIds: flatIds, sections
      });
    } else if (t === "summary-completion" || t === "summary-with-list-of-words") {
      const state = { idx: 0 };
      const paragraphs = (q.summary || []).map(s => injectNumberedBlanks(s, flatIds, state));
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "summary-completion",
        title, instruction, summaryTitle: q.title || "", questionIds: flatIds,
        paragraphs, wordList: q["word-list"] || q.options || undefined
      });
    } else if (t === "mcq-one-choice" || t === "mcq") {
      flatIds.forEach(id => mcqNumIds.push(id));
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "mcq",
        title, instruction, questionIds: flatIds,
        items: (q.questions || []).map((txt, i) => ({
          id: flatIds[i],
          text: txt,
          options: ((q.options && q.options[i]) || []).map((optText, oi) => ({
            letter: String.fromCharCode(65 + oi),
            text: String(optText || "")
          }))
        }))
      });
    } else if (t === "list-of-headings") {
      questionGroups.push({
        part, groupNumber: q.group || (gIdx + 1), type: "matching-headings",
        title, instruction, questionIds: flatIds,
        headings: q.headings || q.options || [],
        paragraphs: q.paragraphs || []
      });
    }
  });

  const v2Answers = {};
  const mcqSet = new Set(mcqNumIds);
  Object.entries(r.answers || {}).forEach(([k, v]) => {
    const arr = Array.isArray(v) ? v : [v];
    if (mcqSet.has(Number(k))) {
      v2Answers[k] = arr.map(numToLetter).filter(Boolean);
    } else {
      v2Answers[k] = arr.map(x => String(x || ""));
    }
  });

  return {
    mockNumber: mockDoc.mockNumber,
    title: mockDoc.mockNumber.replace(/^General-UKA-FINAL-/i, "General IELTS Mock "),
    isGeneralTraining: true,
    testType: "GT",
    passages,
    questionGroups,
    answers: v2Answers,
    explanations: r.explanations || [],
    answerExplanations: r.explanations || [],
    _mcqNumIds: mcqNumIds
  };
}

router.get("/full-mock-v2/:mockID/:module", async (req, res) => {
  try {
    const { mockID, module: mod } = req.params;
    const mockDoc = await TestQuestions.findOne({ mockNumber: mockID }).lean();
    if (!mockDoc) {
      return res.status(404).json({ success: false, message: "Mock test not found" });
    }
    if (mod === "listening") {
      return res.json({ success: true, data: adaptFullMockListeningToV2(mockDoc) });
    }
    if (mod === "reading") {
      return res.json({ success: true, data: adaptFullMockReadingToV2(mockDoc) });
    }
    if (mod === "writing") {
      return res.json({
        success: true,
        data: {
          mockNumber: mockDoc.mockNumber,
          title: mockDoc.mockNumber.replace(/^General-UKA-FINAL-/i, "General IELTS Mock "),
          isGeneralTraining: /^General/i.test(mockDoc.mockNumber),
          testType: /^General/i.test(mockDoc.mockNumber) ? "GT" : "Academic",
          writing: mockDoc.writing || {}
        }
      });
    }
    return res.status(400).json({ success: false, message: "Invalid module" });
  } catch (err) {
    console.error("Full mock V2 adapter error:", err);
    return res.status(500).json({ success: false, message: "Server error loading full mock module" });
  }
});

// ==========================================
// ৪. এক্সাম সাবমিশন ও রেজাল্ট প্রসেসিং
// ==========================================
function calcIeltsBand(raw, isGTReading = false) {
  const score = Number(raw) || 0;
  if (isGTReading) {
    if (score >= 40) return 9.0;
    if (score >= 39) return 8.5;
    if (score >= 37) return 8.0;
    if (score >= 36) return 7.5;
    if (score >= 34) return 7.0;
    if (score >= 32) return 6.5;
    if (score >= 30) return 6.0;
    if (score >= 27) return 5.5;
    if (score >= 23) return 5.0;
    if (score >= 19) return 4.5;
    if (score >= 15) return 4.0;
    if (score >= 12) return 3.5;
    if (score >= 9) return 3.0;
    if (score >= 6) return 2.5;
    return 2.0;
  }
  if (score >= 39) return 9.0;
  if (score >= 37) return 8.5;
  if (score >= 35) return 8.0;
  if (score >= 32) return 7.5;
  if (score >= 30) return 7.0;
  if (score >= 26) return 6.5;
  if (score >= 23) return 6.0;
  if (score >= 18) return 5.5;
  if (score >= 16) return 5.0;
  if (score >= 13) return 4.5;
  if (score >= 10) return 4.0;
  if (score >= 7) return 3.5;
  if (score >= 5) return 3.0;
  if (score >= 3) return 2.5;
  return 2.0;
}
router.post("/update-mock-info", async (req, res) => {
  try {
    const { score, mistakes, mod, writingInputs, answers } = req.body;
    const sessionUser = req.session.user || req.session.candidate;

    if (!mod) {
      return res.status(400).json({ error: "Module type is required" });
    }

    const currentMockId = req.body.testId || (req.session.mock ? req.session.mock.mockNumber : "Free-Mock");

    if (!req.session.examResults) {
      req.session.examResults = {};
    }

    if (mod === "listening") {
      req.session.examResults.listening = { score, mistakes, answers };
    } else if (mod === "reading") {
      req.session.examResults.reading = { score, mistakes, answers };
    } else if (mod === "writing") {
      req.session.examResults.writing = { writingInputs };
    }

    let syncedRecordId = null;
    const sessEmail = sessionUser && sessionUser.email ? String(sessionUser.email).toLowerCase().trim() : "";
    if (sessEmail && sessEmail !== "guest@ieltsmockpoint.com" && currentMockId) {
      try {
        const user = await User.findOne({ email: sessionUser.email });

        if (user) {
          if (!Array.isArray(user.mockInformation)) {
            user.mockInformation = [];
          }

          let mockRecord = user.mockInformation.find((obj) => obj.mockID === currentMockId);

          if (!mockRecord) {
            mockRecord = { mockID: currentMockId };
            user.mockInformation.push(mockRecord);
          }

          if (mod === "listening") {
            mockRecord.listening = { score, mistakes };
          } else if (mod === "reading") {
            mockRecord.reading = { score, mistakes };
          } else if (mod === "writing") {
            mockRecord.writing = { writingInputs };
            mockRecord.completed = true;

            if (typeof AdminNotifs !== "undefined") {
              const newNotif = new AdminNotifs({
                username: user.username,
                mockNumber: currentMockId,
                time: new Date(),
              });
              await newNotif.save();
            }
          }

          user.markModified("mockInformation");
          await user.save();
        }

        // Also sync to StudentTestRecord for seamless dashboard tracking
        try {
          const userEmail = sessionUser.email.toLowerCase().trim();
          const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
          let record = await StudentTestRecord.findOne({
            userEmail,
            testId: currentMockId,
            lastSavedAt: { $gte: sixHoursAgo }
          }).sort({ completedAt: -1, lastSavedAt: -1, createdAt: -1 });
          if (!record) {
            record = await StudentTestRecord.findOne({
              userEmail,
              testId: currentMockId,
              status: "in-progress"
            }).sort({ lastSavedAt: -1 });
          }
          if (!record) {
            const isPrem = currentMockId.includes("Premium");
            const isGen = currentMockId.includes("General");
            record = new StudentTestRecord({
              userEmail,
              userId: sessionUser.id || null,
              testType: isPrem ? "Premium Full Mock" : (isGen ? "General Full Mock" : "Academic Full Mock"),
              testId: currentMockId,
              title: isPrem ? currentMockId.replace(/-UKA-FINAL-/i, " Premium Mock ") : (isGen ? currentMockId.replace(/^General-UKA-FINAL-/i, "General IELTS Mock ") : currentMockId.replace(/-UKA-FINAL-/i, " Academic Mock ")),
              status: "completed",
              answers: {},
              mistakes: {}
            });
          } else if (/^General-UKA-FINAL-/i.test(currentMockId)) {
            record.testType = "General Full Mock";
            record.title = currentMockId.replace(/^General-UKA-FINAL-/i, "General IELTS Mock ");
          }

          if (!record.answers) record.answers = {};
          if (!record.mistakes) record.mistakes = {};

          const isGenReading = /^General/i.test(currentMockId) || /General/i.test(String(record.testType || ""));
          if (mod === "listening") {
            if (score !== undefined && score !== null) {
              record.listeningScore = Number(score);
              record.listeningBand = calcIeltsBand(score);
            }
            if (answers) record.answers.listening = answers;
            if (mistakes) record.mistakes.listening = mistakes;
          } else if (mod === "reading") {
            if (score !== undefined && score !== null) {
              record.readingScore = Number(score);
              record.readingBand = calcIeltsBand(score, isGenReading);
            }
            if (answers) record.answers.reading = answers;
            if (mistakes) record.mistakes.reading = mistakes;
          } else if (mod === "writing") {
            if (writingInputs) {
              record.answers.writing = writingInputs;
              const textParts = [writingInputs["part-1"], writingInputs["part-2"], writingInputs.task1, writingInputs.task2]
                .filter(v => typeof v === "string").join(" ");
              const wCount = textParts.trim().split(/\s+/).filter(Boolean).length;
              if (wCount > 0) record.totalWords = wCount;
            }
          }

          record.status = "completed";

          const bands = [record.listeningBand, record.readingBand, record.writingBand, record.speakingBand].filter(b => typeof b === 'number' && b > 0);
          if (bands.length > 0) {
            const rawAvg = bands.reduce((a, b) => a + b, 0) / bands.length;
            record.overallBand = Math.round(rawAvg * 2) / 2;
          }

          const now = new Date();
          record.lastSavedAt = now;
          if (!record.completedAt) record.completedAt = now;
          record.markModified("answers");
          record.markModified("mistakes");
          await record.save();
          syncedRecordId = record._id;
          // Clean up any leftover in-progress drafts for this completed mock so dashboard stays deduplicated
          await StudentTestRecord.deleteMany({
            userEmail,
            testId: currentMockId,
            status: "in-progress",
            _id: { $ne: record._id }
          });
        } catch (recErr) {
          console.warn("StudentTestRecord sync notice:", recErr.message);
        }
      } catch (err) {
        console.error("Error saving mock info to database:", err);
      }
    }

    return res.status(200).json({
      success: true,
      module: mod,
      recordId: syncedRecordId || null,
      score: score !== undefined ? score : null,
      mistakes: mistakes || [],
      writingInputs: writingInputs || null,
      message: "Submission successful"
    });
  } catch (error) {
    console.error("Critical error in update-mock-info:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// ==========================================
// ৫. অ্যাডমিন ভিউ ও ম্যানেজমেন্ট রাউটস
// ==========================================
router.get("/user-information-for-admin", (req, res) => {
  if (req.session.user) {
    res.json({
      username: req.session.user.username,
      email: req.session.user.email,
      mockInformation: req.session.user.mockInformation,
    });
  } else {
    res.status(401).send("Unauthorized");
  }
});

router.get("/user-information-for-admin-better", requireAdminAuth, async (req, res) => {
  const { email } = req.query;
  try {
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(404).send("User not found");
    }
    res.json({
      username: user.username,
      email: user.email,
      mockInformation: user.mockInformation,
    });
  } catch (err) {
    res.status(500).send("Server error");
  }
});

router.get("/notification-information-for-admin", requireAdminAuth, async (req, res) => {
  try {
    const notifications = await AdminNotifs.find({});
    res.json(notifications);
  } catch (error) {
    console.error("Error fetching Notifications:", error);
    res.status(500).send("Error fetching notifications");
  }
});

// ==========================================
// ৬. স্পিকিং টেস্ট বুকিং
// ==========================================
router.post("/add-speaking-test-booking", async (req, res) => {
  const { username, plan, email, bookingsLeft, speaking_dates } = req.body;
  if (!username || !email || !speaking_dates) {
    return res.status(400).send("Missing required fields");
  }

  try {
    const newBooker = new SpeakingBookings({
      username,
      plan: plan || "Free",
      email,
      bookingsLeft,
      speaking_dates,
    });
    await newBooker.save();
    res.status(200).send("Booking created successfully");
  } catch (err) {
    res.status(500).send("Error adding booking: " + err.message);
  }
});

router.post("/update-speaking-test-booking", async (req, res) => {
  const { email, bookingsLeft, speaking_dates } = req.body;
  try {
    const user = await SpeakingBookings.findOne({ email: email });
    if (!user) {
      return res.status(404).send("User not found");
    }
    user.bookingsLeft = bookingsLeft;
    if (speaking_dates && speaking_dates.length > 0) {
      user.speaking_dates.push({
        testId: speaking_dates[0].testId,
        date: speaking_dates[0].date,
        time: speaking_dates[0].time,
        completed: speaking_dates[0].completed,
      });
      user.markModified("speaking_dates");
    }
    await user.save();
    res.status(200).send("Booking updated");
  } catch (err) {
    console.error("Error updating booking:", err);
    res.status(500).send("Update failed");
  }
});

router.get("/speaking-booking-data", async (req, res) => {
  try {
    const data = await SpeakingBookings.find();
    res.json(data);
  } catch (err) {
    res.status(500).send("Error fetching speaking data");
  }
});

// ==========================================
// ৭. প্র্যাকটিস ডেটা রাউটস (CAMBRIDGE vs QUESTION-TYPE)
// ==========================================
const _pracDataCache = new Map();
const PRAC_CACHE_TTL = 30 * 60 * 1000; // 30 minutes
function getCachedPracData(key) {
  const item = _pracDataCache.get(key);
  if (item && (Date.now() - item.time < PRAC_CACHE_TTL)) {
    return item.data;
  }
  return null;
}
function setCachedPracData(key, data) {
  _pracDataCache.set(key, { data, time: Date.now() });
}

// ১. LISTENING DATA
router.get("/pracDataListening", async (req, res) => {
  try {
    res.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
    const { book, test, part, type, pracNumber } = req.query;
    const cacheKey = `pdl_${book || ''}_${test || ''}_${part || ''}_${type || ''}_${pracNumber || ''}`;
    const cached = getCachedPracData(cacheKey);
    if (cached) return res.json(cached);

    // [ক] QUESTION TYPE PRACTICE: যদি type এবং pracNumber থাকে
    if (type && pracNumber) {
      const db = mongoose.connection.db;
      // সরাসরি প্র্যাকটিস কালেকশন থেকে কুয়েরি
      const pracDoc = await db.collection("listening-practices").findOne({
        type: type,
        pracNumber: pracNumber
      });

      if (pracDoc) {
        setCachedPracData(cacheKey, pracDoc);
        return res.json(pracDoc);
      }
      return res.status(404).json({ error: "Listening question-type practice not found" });
    }

    // [খ] CAMBRIDGE TEST: যদি book এবং test থাকে
    if (book && test) {
      const db = mongoose.connection.db;
      const bNum = isNaN(book) ? book : Number(book);
      const tNum = isNaN(test) ? test : Number(test);

      const cDoc = await db.collection("cambridge_listening").findOne({
        $or: [
          { book: bNum, testNo: tNum },
          { book: String(book), testNo: String(test) },
          { book: bNum, test: tNum },
          { bookNumber: bNum, testNumber: tNum }
        ]
      });

      if (cDoc) {
        let finalQuestions = cDoc.questions || [];
        let finalAudio = cDoc.audioUrl || "";

        // নির্দিষ্ট পার্ট চাইলে
        if (part) {
          const pNum = Number(part);
          finalQuestions = finalQuestions.filter((q) => Number(q.part) === pNum);
          if (cDoc.partAudios && cDoc.partAudios[String(pNum)]) {
            finalAudio = cDoc.partAudios[String(pNum)];
          }
        }

        const payload = {
          ...cDoc,
          type: cDoc.title || `Cambridge ${book} Test ${test}`,
          listening: {
            questions: finalQuestions,
            instructions: cDoc.instructions || [],
            answers: cDoc.answers || {},
            answerExplanations: cDoc.answerExplanations || {},
            audioUrl: finalAudio,
            audio: finalAudio,
            partAudios: cDoc.partAudios || {}
          }
        };
        setCachedPracData(cacheKey, payload);
        return res.json(payload);
      }
      return res.status(404).json({ error: "Cambridge listening test not found" });
    }

    res.status(400).json({ error: "Missing required parameters (type/pracNumber OR book/test)" });
  } catch (err) {
    console.error("pracDataListening error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ২. READING DATA
router.get("/pracDataReading", async (req, res) => {
  try {
    res.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
    const { book, test, type, pracNumber } = req.query;
    const cacheKey = `pdr_${book || ''}_${test || ''}_${type || ''}_${pracNumber || ''}`;
    const cached = getCachedPracData(cacheKey);
    if (cached) return res.json(cached);

    // [ক] QUESTION TYPE PRACTICE: যদি type এবং pracNumber থাকে
    if (type && pracNumber) {
      const db = mongoose.connection.db;
      // সরাসরি রিডিং প্র্যাকটিস কালেকশন থেকে কুয়েরি
      const pracDoc = await db.collection("reading-practices").findOne({
        type: type,
        pracNumber: pracNumber
      });

      if (pracDoc) {
        setCachedPracData(cacheKey, pracDoc);
        return res.json(pracDoc);
      }
      return res.status(404).json({ error: "Reading question-type practice not found" });
    }

    // [খ] CAMBRIDGE READING: যদি book এবং test থাকে
    if (book && test) {
      const db = mongoose.connection.db;
      const bNum = isNaN(book) ? book : Number(book);
      const tNum = isNaN(test) ? test : Number(test);

      const cDoc = await db.collection("cambridge_reading").findOne({
        $or: [
          { book: bNum, testNo: tNum },
          { book: String(book), testNo: String(test) },
          { book: bNum, test: tNum },
          { bookNumber: bNum, testNumber: tNum }
        ]
      });

      if (cDoc) {
        return res.json({
          ...cDoc,
          type: cDoc.title || `Cambridge ${book} Reading Test ${test}`,
          reading: {
            passages: cDoc.passages || [],
            questions: cDoc.questions || [],
            instructions: cDoc.instructions || [],
            answers: cDoc.answers || {},
            answerExplanations: cDoc.answerExplanations || {}
          }
        });
      }
      return res.status(404).json({ error: "Cambridge reading test not found" });
    }

    res.status(400).json({ error: "Missing required parameters (type/pracNumber OR book/test)" });
  } catch (err) {
    console.error("pracDataReading error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ৩. WRITING DATA
router.get("/pracDataWriting", async (req, res) => {
  try {
    res.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
    const { book, test, type, pracNumber } = req.query;

    if (type && pracNumber) {
      const db = mongoose.connection.db;
      const pracDoc = await db.collection("writing-practices").findOne({
        type: type,
        pracNumber: pracNumber
      });
      if (pracDoc) return res.json(pracDoc);
      return res.status(404).json({ error: "Writing practice not found" });
    }

    if (book && test) {
      const db = mongoose.connection.db;
      const bNum = isNaN(book) ? book : Number(book);
      const tNum = isNaN(test) ? test : Number(test);

      const cDoc = await db.collection("cambridgewritings").findOne({
        $or: [
          { book: bNum, testNo: tNum },
          { book: String(book), testNo: String(test) }
        ]
      });

      if (cDoc) return res.json(cDoc);
      return res.status(404).json({ error: "Cambridge writing not found" });
    }

    res.status(400).json({ error: "Missing parameters" });
  } catch (err) {
    console.error("pracDataWriting error:", err);
    res.status(500).json({ error: err.message });
  }
});








// ==========================================
// SYSTEM SETTINGS & ACCESS CONTROL PHASES
// ==========================================
function requireAdminAuth(req, res, next) {
  if (req.session && req.session.isAdmin === true) {
    return next();
  }
  return res.status(401).json({ success: false, message: "Unauthorized admin session. Please log in again." });
}

router.post("/admin/login", (req, res) => {
  const username = String(req.body.username || "").trim();
  const password = String(req.body.password || "");
  const primaryUser = process.env.ADMIN_USER || "Talha";
  const primaryPass = process.env.ADMIN_PASS || "Talha123@#";
  const secondaryUser = process.env.UKA_ADMIN_USER || "UKA";
  const secondaryPass = process.env.UKA_ADMIN_PASS || "@abcxyz634#";

  if ((username === primaryUser && password === primaryPass) || (username === secondaryUser && password === secondaryPass)) {
    req.session.isAdmin = true;
    req.session.adminUser = username;
    return req.session.save((err) => {
      if (err) return res.status(500).json({ success: false, message: "Failed to create admin session" });
      return res.json({ success: true, adminUser: username });
    });
  }
  return res.status(401).json({ success: false, message: "Invalid username or password!" });
});

router.post("/admin/logout", (req, res) => {
  if (req.session) {
    delete req.session.isAdmin;
    delete req.session.adminUser;
    return req.session.save(() => res.json({ success: true }));
  }
  return res.json({ success: true });
});

router.get("/admin/session", (req, res) => {
  const authenticated = Boolean(req.session && req.session.isAdmin === true);
  return res.json({
    success: true,
    authenticated,
    adminUser: authenticated ? (req.session.adminUser || "admin") : null
  });
});

// 1-Click Automated System QA Monitor (Read-Only, Zero AI Cost)
router.get("/admin/qa-check", requireAdminAuth, async (req, res) => {
  try {
    const { runFullQaChecks } = require("../utils/qaRunner");
    const rootDir = path.resolve(__dirname, "..");
    const port = process.env.PORT || 5001;
    const baseUrl = `http://127.0.0.1:${port}`;
    const report = await runFullQaChecks({ rootDir, baseUrl });
    return res.json(report);
  } catch (err) {
    console.error("Admin QA check error:", err);
    return res.status(500).json({ success: false, message: err.message || "QA check failed" });
  }
});

router.get("/admin/accounts", requireAdminAuth, async (req, res) => {
  try {
    const q = String(req.query.search || "").trim();
    const filterType = String(req.query.filter || "all").toLowerCase();
    const sortType = String(req.query.sort || "newest").toLowerCase();
    const limitParam = String(req.query.limit || "200").toLowerCase();
    const rowLimit = limitParam === "all" ? 5000 : Math.min(5000, Math.max(50, parseInt(limitParam, 10) || 200));

    const nowUtc = new Date();
    const BD_OFFSET_MS = 6 * 60 * 60 * 1000;
    const nowBd = new Date(nowUtc.getTime() + BD_OFFSET_MS);
    const startOfTodayBdUtc = new Date(
      Date.UTC(nowBd.getUTCFullYear(), nowBd.getUTCMonth(), nowBd.getUTCDate()) - BD_OFFSET_MS
    );
    const startOf7dBdUtc = new Date(startOfTodayBdUtc.getTime() - 6 * 24 * 60 * 60 * 1000);

    const andClauses = [];
    if (q) {
      andClauses.push({
        $or: [
          { name: { $regex: q, $options: "i" } },
          { email: { $regex: q, $options: "i" } }
        ]
      });
    }
    if (filterType === "premium") {
      andClauses.push({
        isPremium: true,
        $or: [{ premiumExpiresAt: null }, { premiumExpiresAt: { $gt: nowUtc } }]
      });
    } else if (filterType === "free") {
      andClauses.push({
        $or: [
          { isPremium: { $ne: true } },
          { premiumExpiresAt: { $lte: nowUtc } }
        ]
      });
    } else if (filterType === "google") {
      andClauses.push({ provider: "google" });
    } else if (filterType === "local") {
      andClauses.push({ provider: { $ne: "google" } });
    } else if (filterType === "today") {
      andClauses.push({ createdAt: { $gte: startOfTodayBdUtc } });
    } else if (filterType === "7d") {
      andClauses.push({ createdAt: { $gte: startOf7dBdUtc } });
    }

    const filter = andClauses.length ? { $and: andClauses } : {};
    let sortSpec = { createdAt: -1 };
    if (sortType === "oldest") sortSpec = { createdAt: 1 };
    else if (sortType === "name") sortSpec = { name: 1, createdAt: -1 };
    else if (sortType === "premium") sortSpec = { isPremium: -1, createdAt: -1 };

    const [accountsRaw, matchedCount, totalCount, googleCount, localCount, premiumCount, todayCount, weekCount] = await Promise.all([
      Account.find(filter)
        .select("name email provider role isPremium plan premiumExpiresAt paymentProvider lastTransactionId createdAt")
        .sort(sortSpec)
        .limit(rowLimit)
        .lean(),
      Account.countDocuments(filter),
      Account.countDocuments({}),
      Account.countDocuments({ provider: "google" }),
      Account.countDocuments({ provider: { $ne: "google" } }),
      Account.countDocuments({
        isPremium: true,
        $or: [{ premiumExpiresAt: null }, { premiumExpiresAt: { $gt: nowUtc } }]
      }),
      Account.countDocuments({ createdAt: { $gte: startOfTodayBdUtc } }),
      Account.countDocuments({ createdAt: { $gte: startOf7dBdUtc } })
    ]);

    // Enrich returned accounts with real test activity stats from StudentTestRecord
    const emails = accountsRaw.map(a => String(a.email || "").toLowerCase().trim()).filter(Boolean);
    const activityMap = new Map();
    if (emails.length) {
      try {
        const agg = await StudentTestRecord.aggregate([
          { $match: { userEmail: { $in: emails } } },
          {
            $group: {
              _id: { $toLower: "$userEmail" },
              testsCount: { $sum: 1 },
              avgBand: {
                $avg: {
                  $let: {
                    vars: {
                      b: {
                        $ifNull: [
                          "$overallBand",
                          { $ifNull: ["$listeningBand", { $ifNull: ["$readingBand", { $ifNull: ["$writingBand", "$speakingBand"] }] }] }
                        ]
                      }
                    },
                    in: { $cond: [{ $gt: ["$$b", 0] }, "$$b", null] }
                  }
                }
              },
              lastActiveAt: { $max: "$createdAt" }
            }
          }
        ]);
        for (const row of agg) {
          activityMap.set(row._id, {
            testsCount: row.testsCount || 0,
            avgBand: row.avgBand ? Math.round(row.avgBand * 10) / 10 : null,
            lastActiveAt: row.lastActiveAt || null
          });
        }
      } catch (aggErr) {
        console.warn("Account activity enrichment skipped:", aggErr.message);
      }
    }

    let accounts = accountsRaw.map(a => {
      const em = String(a.email || "").toLowerCase().trim();
      const act = activityMap.get(em) || { testsCount: 0, avgBand: null, lastActiveAt: null };
      return {
        ...a,
        testsCount: act.testsCount,
        avgBand: act.avgBand,
        lastActiveAt: act.lastActiveAt
      };
    });

    if (sortType === "active") {
      accounts.sort((a, b) => (b.testsCount || 0) - (a.testsCount || 0));
    }

    return res.json({
      success: true,
      accounts,
      matchedCount,
      counts: {
        total: totalCount,
        google: googleCount,
        local: localCount,
        premium: premiumCount,
        today: todayCount,
        week: weekCount
      }
    });
  } catch (err) {
    console.error("Error fetching admin accounts:", err);
    return res.status(500).json({ success: false, message: "Failed to fetch accounts" });
  }
});

router.post("/admin/accounts/:id/premium", requireAdminAuth, async (req, res) => {
  try {
    const { isPremium, plan, days } = req.body;
    const enable = Boolean(isPremium);
    let expiresAt = null;
    if (enable && Number(days) > 0) {
      expiresAt = new Date(Date.now() + Number(days) * 24 * 60 * 60 * 1000);
    }
    const update = {
      isPremium: enable,
      plan: enable ? (plan || "premium") : "free",
      premiumExpiresAt: enable ? expiresAt : null,
      paymentProvider: enable ? "admin_manual" : null
    };
    const updated = await Account.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true }
    ).select("name email provider role isPremium plan premiumExpiresAt paymentProvider createdAt");
    if (!updated) return res.status(404).json({ success: false, message: "Account not found" });
    return res.json({ success: true, account: updated });
  } catch (err) {
    console.error("Error updating account premium status:", err);
    return res.status(500).json({ success: false, message: "Failed to update account premium status" });
  }
});

let _cachedSettings = null;
let _cachedSettingsTime = 0;
const SETTINGS_CACHE_TTL = 60 * 1000; // 60 seconds in-memory cache for ultra-fast page loads

router.get("/system-settings", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    if (_cachedSettings && (Date.now() - _cachedSettingsTime < SETTINGS_CACHE_TTL)) {
      return res.json({ success: true, settings: _cachedSettings });
    }

    let settings = await SystemSettings.findOne({ key: "global_config" });
    if (!settings) {
      settings = await SystemSettings.create({
        key: "global_config",
        currentPhase: 1,
        freeAcademicMocksCount: 1,
        freePremiumMocksCount: 1,
        freeGeneralMocksCount: 1,
        freeFullMocksCount: 1,
        freeSpeakingTestsCount: 1,
        freeSpeakingPartsCount: 1,
        freeRecentTestsCount: 2,
        freePartsPerTest: 1,
        freeQuestionTypesPerTest: 0,
        freePracticeHubSets: 2,
        freeAiWritingPerDay: 3,
        loginReminderEnabled: true,
        loginReminderMode: "every_time",
        welcomePopupEnabled: true,
        cambridgeAlwaysFree: true
      });
    } else {
      let dirty = false;
      if (settings.freeRecentTestsCount === undefined) {
        settings.freeRecentTestsCount = 2;
        dirty = true;
      }
      if (!settings.loginReminderMode) {
        settings.loginReminderMode = "every_time";
        dirty = true;
      }
      if (dirty) await settings.save();
    }
    _cachedSettings = settings;
    _cachedSettingsTime = Date.now();
    return res.json({ success: true, settings });
  } catch (err) {
    console.error("Error fetching system settings:", err);
    return res.status(500).json({ error: "Failed to fetch system settings" });
  }
});

router.post("/admin/system-settings", requireAdminAuth, async (req, res) => {
  try {
    const {
      currentPhase,
      freeAcademicMocksCount,
      freePremiumMocksCount,
      freeGeneralMocksCount,
      freeFullMocksCount,
      freeSpeakingTestsCount,
      freeSpeakingPartsCount,
      freeRecentTestsCount,
      freePartsPerTest,
      freeQuestionTypesPerTest,
      freePracticeHubSets,
      freeAiWritingPerDay,
      loginReminderEnabled,
      loginReminderMode,
      welcomePopupEnabled,
      cambridgeAlwaysFree,
      singleSessionEnabled,
      promoBannerEnabled,
      promoBannerText,
      promoBannerLinkText,
      promoBannerUrl
    } = req.body;

    const parseNum = (val, fallback) => {
      const n = Number(val);
      return isNaN(n) ? fallback : n;
    };

    const updateFields = {
      updatedAt: new Date(),
      updatedBy: req.session?.adminUser || "admin",
      cambridgeAlwaysFree: cambridgeAlwaysFree === undefined ? true : Boolean(cambridgeAlwaysFree)
    };

    if (currentPhase !== undefined) updateFields.currentPhase = parseNum(currentPhase, 1);
    if (freeAcademicMocksCount !== undefined) updateFields.freeAcademicMocksCount = parseNum(freeAcademicMocksCount, 1);
    if (freePremiumMocksCount !== undefined) updateFields.freePremiumMocksCount = parseNum(freePremiumMocksCount, 1);
    if (freeGeneralMocksCount !== undefined) updateFields.freeGeneralMocksCount = parseNum(freeGeneralMocksCount, 1);
    if (freeFullMocksCount !== undefined) {
      updateFields.freeFullMocksCount = parseNum(freeFullMocksCount, 1);
      if (freeAcademicMocksCount === undefined) updateFields.freeAcademicMocksCount = parseNum(freeFullMocksCount, 1);
    }
    if (freeSpeakingTestsCount !== undefined) updateFields.freeSpeakingTestsCount = parseNum(freeSpeakingTestsCount, 1);
    if (freeSpeakingPartsCount !== undefined) updateFields.freeSpeakingPartsCount = parseNum(freeSpeakingPartsCount, 1);
    if (freeRecentTestsCount !== undefined) updateFields.freeRecentTestsCount = parseNum(freeRecentTestsCount, 2);
    if (freePartsPerTest !== undefined) updateFields.freePartsPerTest = parseNum(freePartsPerTest, 1);
    if (freeQuestionTypesPerTest !== undefined) updateFields.freeQuestionTypesPerTest = parseNum(freeQuestionTypesPerTest, 0);
    if (freePracticeHubSets !== undefined) updateFields.freePracticeHubSets = parseNum(freePracticeHubSets, 2);
    if (freeAiWritingPerDay !== undefined) updateFields.freeAiWritingPerDay = parseNum(freeAiWritingPerDay, 1);
    if (loginReminderEnabled !== undefined) updateFields.loginReminderEnabled = !!loginReminderEnabled;
    if (loginReminderMode !== undefined && ["every_time", "once_per_session"].includes(loginReminderMode)) {
      updateFields.loginReminderMode = loginReminderMode;
    }
    if (welcomePopupEnabled !== undefined) updateFields.welcomePopupEnabled = !!welcomePopupEnabled;
    if (singleSessionEnabled !== undefined) updateFields.singleSessionEnabled = !!singleSessionEnabled;
    if (promoBannerEnabled !== undefined) updateFields.promoBannerEnabled = !!promoBannerEnabled;
    if (promoBannerText !== undefined) updateFields.promoBannerText = String(promoBannerText || "").trim().slice(0, 260);
    if (promoBannerLinkText !== undefined) updateFields.promoBannerLinkText = String(promoBannerLinkText || "").trim().slice(0, 80);
    if (promoBannerUrl !== undefined) updateFields.promoBannerUrl = String(promoBannerUrl || "").trim().slice(0, 240);

    const updated = await SystemSettings.findOneAndUpdate(
      { key: "global_config" },
      { $set: updateFields },
      { upsert: true, new: true }
    );
    _cachedSettings = updated;
    _cachedSettingsTime = Date.now();
    try { require("../utils/phaseGuard").invalidateSettingsCache(); } catch (_) {}
    try { require("../utils/sessionGuard").invalidateSessionSettingsCache(); } catch (_) {}

    return res.json({ success: true, settings: updated });
  } catch (err) {
    console.error("Error saving system settings:", err);
    return res.status(500).json({ error: "Failed to save system settings" });
  }
});

// ==========================================
// CANDIDATE DASHBOARD DATA AGGREGATOR
// ==========================================
router.get("/student/dashboard-data", async (req, res) => {
  try {
    const sessionUser = req.session && (req.session.user || req.session.candidate);
    const isAdmin = Boolean(req.session && (req.session.isAdmin || req.session.admin));
    let userEmail = (sessionUser && sessionUser.email ? sessionUser.email : "").toLowerCase().trim();
    if (isAdmin && !userEmail && req.query.email) {
      userEmail = String(req.query.email).toLowerCase().trim();
    }

    if (!userEmail || userEmail === "guest@ieltsmockpoint.com") {
      return res.status(401).json({ success: false, message: "Please log in to view dashboard" });
    }

    // 1. Fetch from StudentTestRecord
    const records = await StudentTestRecord.find({
      userEmail,
      $or: [
        { status: "completed" },
        { status: "in-progress" },
        { listeningScore: { $ne: null } },
        { readingScore: { $ne: null } },
        { writingBand: { $ne: null } },
        { speakingBand: { $ne: null } },
        { "answers.listening": { $exists: true } },
        { "answers.reading": { $exists: true } },
        { "answers.writing": { $exists: true } },
        { "answers.speaking": { $exists: true } }
      ]
    }).sort({ completedAt: -1, lastSavedAt: -1, createdAt: -1 }).lean();

    // 2. Fetch from User.mockInformation
    let legacyMockList = [];
    let userDoc = null;
    try {
      userDoc = await User.findOne({ email: userEmail }).lean();
      if (userDoc && Array.isArray(userDoc.mockInformation)) {
        legacyMockList = userDoc.mockInformation;
      }
    } catch (e) {
      console.warn("Legacy mockInformation query error:", e.message);
    }

    // Combine test items cleanly
    const combinedHistory = [];
    const seenIds = new Set();

    records.forEach(r => {
      if (r.testId) {
        seenIds.add(r.testId);
        seenIds.add('legacy-' + r.testId);
      }
      if (r._id) {
        seenIds.add(r._id.toString());
      }

      const validBands = [r.listeningBand, r.readingBand, r.writingBand, r.speakingBand].filter(b => typeof b === 'number' && b > 0);
      let calculatedOverall = r.overallBand || 0;
      if (!calculatedOverall && validBands.length > 0) {
        const avg = validBands.reduce((a, b) => a + b, 0) / validBands.length;
        calculatedOverall = Math.round(avg * 2) / 2;
      }

      combinedHistory.push({
        id: r._id,
        testId: r.testId,
        title: r.title || 'IELTS Mock Test',
        testType: r.testType || 'Full Mock',
        module: r.module || null,
        status: r.status || (r.completedAt ? 'completed' : 'in-progress'),
        lastSavedAt: r.lastSavedAt || null,
        totalQuestions: r.totalQuestions || 40,
        listeningScore: r.listeningScore || 0,
        readingScore: r.readingScore || 0,
        writingScore: r.writingScore || 0,
        listeningBand: r.listeningBand || 0,
        readingBand: r.readingBand || 0,
        writingBand: r.writingBand || 0,
        speakingBand: r.speakingBand || 0,
        speakingScore: r.speakingScore || 0,
        overallBand: calculatedOverall,
        totalWords: r.totalWords || 0,
        feedback: r.feedback || {},
        mistakes: r.mistakes || [],
        answers: r.answers || {},
        completedAt: r.completedAt || r.lastSavedAt || r.updatedAt || r.createdAt || new Date()
      });
    });

    legacyMockList.forEach((m, idx) => {
      const rawMockId = m.mockID || m.testID || '';
      const testKey = 'legacy-' + (rawMockId || idx);
      if (!seenIds.has(testKey) && !seenIds.has(rawMockId)) {
        const rawL = m.listeningScore ?? (m.listening && typeof m.listening === 'object' ? m.listening.score : m.listening);
        const rawR = m.readingScore ?? (m.reading && typeof m.reading === 'object' ? m.reading.score : m.reading);
        const rawW = m.writingScore ?? (m.writing && typeof m.writing === 'object' ? (m.writing.band || m.writing.score) : m.writing);
        const lScore = Number(rawL || 0);
        const rScore = Number(rawR || 0);
        const wScore = Number(rawW || 0);
        const hasAnyScore = lScore > 0 || rScore > 0 || wScore > 0;
        if (!hasAnyScore && !m.date && !m.submittedAt) {
          return; // Skip empty placeholder mocks without scores
        }

        const isGenLegacy = /^General/i.test(rawMockId);
        const lBand = lScore > 0 ? calcIeltsBand(lScore) : 0;
        const rBand = rScore > 0 ? calcIeltsBand(rScore, isGenLegacy) : 0;
        const wBand = wScore > 0 ? (wScore > 9 ? wScore / 10 : wScore) : 0;
        
        const validBands = [lBand, rBand, wBand].filter(b => b > 0);
        let overall = 0;
        if (validBands.length > 0) {
          const rawAvg = validBands.reduce((a, b) => a + b, 0) / validBands.length;
          overall = Math.round(rawAvg * 2) / 2;
        }

        const legacyDate = m.date || m.submittedAt || (userDoc && (userDoc.updatedAt || userDoc.createdAt)) || new Date(0);
        const legacyTitle = m.mockName || (isGenLegacy ? rawMockId.replace(/^General-UKA-FINAL-/i, "General IELTS Mock ") : rawMockId) || ('Academic IELTS Mock ' + (idx + 1));

        combinedHistory.push({
          id: testKey,
          testId: rawMockId || ('Mock ' + (idx + 1)),
          title: legacyTitle,
          testType: isGenLegacy ? 'General Full Mock' : 'Full Mock',
          status: 'completed',
          listeningScore: lScore,
          readingScore: rScore,
          writingScore: wScore,
          listeningBand: lBand,
          readingBand: rBand,
          writingBand: wBand,
          overallBand: overall,
          completedAt: legacyDate
        });
      }
    });

    // Chronologically sort all attempts so newest tests/drafts appear first
    combinedHistory.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

    // Calculate official averages
    let sumListening = 0, sumReading = 0, sumWriting = 0, sumSpeaking = 0, sumOverall = 0;
    let countL = 0, countR = 0, countW = 0, countS = 0, countO = 0;
    let sumLRaw = 0, sumRRaw = 0;
    let totalQuestionsAttempted = 0;
    let totalCorrectAnswers = 0;

    const categoryBreakdown = {
      fullMock: 0,
      recent: 0,
      cambridge: 0,
      daily: 0,
      questionType: 0,
      writing: 0,
      speaking: 0
    };

    combinedHistory.forEach(h => {
      const typeLower = String(h.testType || '').toLowerCase();
      const modLower = String(h.module || '').toLowerCase();
      const idLower = String(h.testId || '').toLowerCase();
      if (typeLower.includes('daily') || idLower.startsWith('daily-')) {
        categoryBreakdown.daily++;
      } else if (typeLower.includes('hub') || typeLower.includes('question') || typeLower.includes('type') || idLower.startsWith('practice-')) {
        categoryBreakdown.questionType++;
      } else if (typeLower.includes('speaking') || modLower === 'speaking' || (h.speakingBand > 0 && !h.listeningBand && !h.readingBand)) {
        categoryBreakdown.speaking++;
      } else if (typeLower.includes('recent')) {
        categoryBreakdown.recent++;
      } else if (typeLower.includes('cambridge')) {
        categoryBreakdown.cambridge++;
      } else if (typeLower.includes('writing') || modLower === 'writing' || (h.writingBand > 0 && !h.listeningBand && !h.readingBand)) {
        categoryBreakdown.writing++;
      } else {
        categoryBreakdown.fullMock++;
      }

      if (h.listeningBand > 0) { 
        sumListening += h.listeningBand; 
        countL++; 
        sumLRaw += (h.listeningScore || 0); 
        totalCorrectAnswers += (h.listeningScore || 0);
        totalQuestionsAttempted += (h.totalQuestions || 40);
      }
      if (h.readingBand > 0) { 
        sumReading += h.readingBand; 
        countR++; 
        sumRRaw += (h.readingScore || 0); 
        totalCorrectAnswers += (h.readingScore || 0);
        totalQuestionsAttempted += (h.totalQuestions || 40);
      }
      if (h.writingBand > 0) { sumWriting += h.writingBand; countW++; }
      if (h.speakingBand > 0) { sumSpeaking += h.speakingBand; countS++; }
      if (h.overallBand > 0) { sumOverall += h.overallBand; countO++; }
    });

    const accuracyRate = totalQuestionsAttempted > 0 ? Math.round((totalCorrectAnswers / totalQuestionsAttempted) * 100) : 0;

    const averages = {
      overall: countO ? Math.round((sumOverall / countO) * 2) / 2 : 0,
      listening: countL ? Math.round((sumListening / countL) * 2) / 2 : 0,
      reading: countR ? Math.round((sumReading / countR) * 2) / 2 : 0,
      writing: countW ? Math.round((sumWriting / countW) * 2) / 2 : 0,
      speaking: countS ? Math.round((sumSpeaking / countS) * 2) / 2 : 0,
      avgListeningScore: countL ? sumLRaw / countL : 0,
      avgReadingScore: countR ? sumRRaw / countR : 0
    };

    return res.json({
      success: true,
      totalTests: combinedHistory.length,
      evaluatedWritingCount: countW,
      evaluatedSpeakingCount: countS,
      totalQuestionsAttempted,
      totalCorrectAnswers,
      accuracyRate,
      categoryBreakdown,
      averages,
      history: combinedHistory
    });
  } catch (err) {
    console.error("Dashboard data load error:", err);
    return res.status(500).json({ error: "Failed to load dashboard data" });
  }
});

// ==========================================
// AUTO-SAVE PROGRESS (REAL-TIME CLOUD SYNC & AUTO DRAFT)
// ==========================================
router.post("/student/auto-save", async (req, res) => {
  try {
    let body = req.body;
    if (typeof body === "string") {
      try { body = JSON.parse(body); } catch(e) {}
    }
    if (!body || typeof body !== "object") {
      body = {};
    }

    const sessionUser = req.session.user || req.session.candidate;
    const userEmail = (sessionUser && sessionUser.email ? sessionUser.email : (body.email || '')).toLowerCase().trim();

    if (!userEmail || userEmail === 'guest@ieltsmockpoint.com') {
      return res.json({ success: true, savedTo: 'local-only', message: 'Guest session' });
    }

    const {
      testId,
      testType,
      module: modName,
      title,
      answers,
      remainingSeconds
    } = body;

    if (!testId) {
      return res.status(400).json({ error: "testId is required" });
    }

    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
    let record = await StudentTestRecord.findOne({
      userEmail,
      testId,
      lastSavedAt: { $gte: sixHoursAgo }
    }).sort({ completedAt: -1, lastSavedAt: -1 });

    if (!record) {
      record = await StudentTestRecord.findOne({
        userEmail,
        testId,
        status: "in-progress"
      }).sort({ lastSavedAt: -1 });
    }

    // Never overwrite a module whose official submission has already completed on this attempt
    if (record && record.status === "completed") {
      const alreadyDone =
        (modName === "listening" && record.listeningScore !== null && record.listeningScore !== undefined) ||
        (modName === "reading" && record.readingScore !== null && record.readingScore !== undefined) ||
        (modName === "writing" && (record.writingBand !== null && record.writingBand !== undefined || (record.answers && record.answers.writing)));
      if (alreadyDone) {
        return res.json({ success: true, recordId: record._id, skippedAfterSubmit: true });
      }
    }

    if (!record) {
      const isGenMock = /^General-UKA-FINAL-/i.test(testId);
      let defaultTitle = isGenMock ? testId.replace(/^General-UKA-FINAL-/i, "General IELTS Mock ") : title;
      if (!defaultTitle) {
        if (testId.toLowerCase().includes("cambridge")) {
          defaultTitle = testId.replace(/cambridge-/i, "Cambridge ").replace(/-/g, " ");
        } else {
          defaultTitle = testId.replace(/-UKA-FINAL-/i, " Mock Test ").replace(/[-_]/g, " ");
        }
      }

      record = new StudentTestRecord({
        userEmail,
        userId: (sessionUser && sessionUser.id) || null,
        testId,
        testType: isGenMock ? "General Full Mock" : (testType || (testId.includes("Premium") ? "Premium Full Mock" : (/general/i.test(testId) ? "General Full Mock" : (testId.toLowerCase().includes("cambridge") ? "Cambridge Test" : "Academic Full Mock")))),
        module: modName || null,
        title: defaultTitle,
        status: "in-progress",
        answers: {}
      });
    }

    if (!record.answers) record.answers = {};
    if (modName && answers) {
      record.answers[modName] = answers;
    } else if (answers) {
      record.answers = Object.assign(record.answers, answers);
    }

    if (modName === "writing" && answers) {
      try {
        const textParts = Object.values(answers).join(" ");
        const words = textParts.trim().split(/\s+/).filter(Boolean).length;
        if (words > 0) record.totalWords = words;
      } catch (e) {}
    }

    const now = new Date();
    record.lastSavedAt = now;
    if (record.status === "completed" && !record.completedAt) {
      record.completedAt = now;
    }
    record.markModified("answers");
    await record.save();

    return res.json({ success: true, recordId: record._id, lastSavedAt: record.lastSavedAt });
  } catch (err) {
    console.error("Auto-save error:", err);
    return res.status(500).json({ error: "Failed to auto-save" });
  }
});

// Helper normalizers for Cambridge V2 (Academic & GT) Dashboard Review
function normalizeV2QuestionGroups(groups) {
  if (!Array.isArray(groups)) return [];
  return groups.map(g => {
    const out = Object.assign({}, g);
    let ids = out.id || out.questionIds || out.ids || [];
    if (!ids.length && Array.isArray(out.items)) {
      ids = out.items.map(it => it.id).filter(Boolean);
    }
    if (!ids.length && Array.isArray(out.sections)) {
      const extracted = [];
      out.sections.forEach(sec => {
        (sec.points || []).forEach(pt => {
          const matches = String(pt).matchAll(/\[blank(?::(\d+))?\]/gi);
          for (const m of matches) {
            if (m[1]) extracted.push(Number(m[1]));
          }
        });
      });
      if (extracted.length) ids = extracted;
    }
    out.id = ids;

    if (!Array.isArray(out.questions) && Array.isArray(out.items)) {
      out.questions = out.items.map(it => it.text || it.question || it.statement || "");
      if (!out.options && out.items.some(it => Array.isArray(it.options) && it.options.length > 0)) {
        out.options = out.items.map(it => it.options || []);
      }
    }

    if (Array.isArray(out.sections) && !Array.isArray(out.paragraphs)) {
      const paras = [];
      out.sections.forEach(sec => {
        if (sec.title) paras.push(sec.title);
        (sec.points || []).forEach(pt => {
          paras.push(String(pt).replace(/\[blank(?::\d+)?\]/gi, "[blank]"));
        });
      });
      out.paragraphs = paras;
    }
    return out;
  });
}

function normalizeV2Explanations(explInput, trapsObj) {
  const result = [];
  if (Array.isArray(explInput)) return explInput;
  if (explInput && typeof explInput === "object") {
    Object.keys(explInput).forEach(k => {
      const val = explInput[k];
      const qNum = Number(k) || k;
      const trapVal = trapsObj && trapsObj[k] ? trapsObj[k] : "";
      if (typeof val === "string") {
        result.push({ qNum, explanation: val, trap: trapVal });
      } else if (val && typeof val === "object") {
        result.push(Object.assign({ qNum, trap: trapVal }, val));
      }
    });
  }
  return result;
}

function normalizeV2ReadingPassages(passages) {
  if (!Array.isArray(passages)) return [];
  return passages.map(p => {
    const out = Object.assign({}, p);
    if (Array.isArray(out["paragraph-content"]) && Array.isArray(out.paragraphs)) {
      return out;
    }
    if (Array.isArray(out.paragraphContent) && out.paragraphContent.length > 0) {
      const letters = [];
      const contents = [];
      out.paragraphContent.forEach((item, idx) => {
        if (typeof item === "string") {
          letters.push(out.noParagraphLetters ? "" : String.fromCharCode(65 + idx));
          contents.push(item);
        } else if (item && typeof item === "object") {
          const lbl = item.label || (out.noParagraphLetters ? "" : String.fromCharCode(65 + idx));
          letters.push(lbl);
          const parts = [];
          if (item.notice) parts.push(`<strong>${item.notice}</strong>`);
          if (item.heading) parts.push(`<strong>${item.heading}</strong>`);
          if (item.text) parts.push(String(item.text).replace(/\n/g, "<br>"));
          contents.push(parts.join("<br>"));
        }
      });
      out.paragraphs = letters;
      out["paragraph-content"] = contents;
    } else if (Array.isArray(out.paragraphs) && out.paragraphs.length > 0) {
      // Academic V2 stores full paragraph text directly in out.paragraphs
      const contents = out.paragraphs.map(s => String(s));
      const letters = out.paragraphs.map((_, idx) => (out.noParagraphLetters ? "" : String.fromCharCode(65 + idx)));
      out.paragraphs = letters;
      out["paragraph-content"] = contents;
    }
    return out;
  });
}

function normalizeV2ListeningTranscripts(transcriptsObj) {
  if (!transcriptsObj || typeof transcriptsObj !== "object") return null;
  // Already structured ({ secKey: { title, dialogue } })
  const firstKey = Object.keys(transcriptsObj)[0];
  if (!firstKey) return null;
  if (transcriptsObj[firstKey] && Array.isArray(transcriptsObj[firstKey].dialogue)) {
    return transcriptsObj;
  }

  const out = {};
  Object.keys(transcriptsObj)
    .sort((a, b) => Number(a) - Number(b))
    .forEach(partKey => {
      const raw = String(transcriptsObj[partKey] || "").trim();
      if (!raw) return;
      const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      let title = `Part ${partKey}`;
      const dialogue = [];
      lines.forEach((line, idx) => {
        if (idx === 0 && /^part\s+\d+$/i.test(line)) {
          title = line;
          return;
        }
        const m = line.match(/^([A-Z][A-Z0-9 .'-]{0,24}):\s*(.*)$/);
        if (m) {
          dialogue.push({ speaker: m[1].trim(), text: m[2].trim() });
        } else if (dialogue.length > 0) {
          dialogue[dialogue.length - 1].text += " " + line;
        } else {
          dialogue.push({ speaker: "Audio", text: line });
        }
      });
      out[partKey] = { title, dialogue };
    });
  return out;
}

function buildV2QuestionList(officialAnswers, userAnswers) {
  if (!officialAnswers || typeof officialAnswers !== "object") return [];
  const uObj = userAnswers || {};
  const list = [];
  for (let q = 1; q <= 40; q++) {
    const qStr = String(q);
    const oRaw = officialAnswers[qStr] !== undefined ? officialAnswers[qStr] : officialAnswers[q];
    if (oRaw === undefined) continue;
    const uRaw = uObj[qStr] !== undefined ? uObj[qStr] : uObj[q];
    const uArr = Array.isArray(uRaw) ? uRaw.map(v => String(v).trim()).filter(Boolean) : (uRaw ? [String(uRaw).trim()] : []);
    const oArr = Array.isArray(oRaw) ? oRaw.map(v => String(v).trim()) : [String(oRaw).trim()];
    const isCorrect = uArr.some(uVal => {
      const uNorm = uVal.toLowerCase();
      return oArr.some(oVal => oVal.toLowerCase() === uNorm);
    });
    list.push({
      qNum: q,
      yourAns: uArr.length > 0 ? uArr.join(", ") : "(Not Answered)",
      officialAns: oArr.join(" / ") || "--",
      isCorrect
    });
  }
  return list;
}

function parseCambridgeOrRecentMeta(record) {
  const idStr = String(record.testId || "");
  const titleStr = String(record.title || "");
  const typeStr = String(record.testType || "");
  const combined = `${idStr} ${titleStr} ${typeStr}`;
  const isV2Match = /cambridge|recent/i.test(combined) || /^(reading|cambridge|recent)-/i.test(idStr);
  if (!isV2Match) return null;

  const isGT = /\bgt\b|general/i.test(combined);
  // Extract 4-digit recent year book (e.g., 2026) first, then 2-digit Cambridge book (e.g., 12..21)
  const bookTestPattern = idStr.match(/(?:cambridge|recent|reading|listening|writing)[-_](?:gt[-_])?(20\d{2}|\d{2})[-_](\d+)/i)
    || combined.match(/\b(20\d{2})\b.*?test[- ]?(\d+)/i)
    || combined.match(/cambridge\s*(?:gt\s*)?(\d{2}).*?test[- ]?(\d+)/i);

  let rawBook = null;
  let testNo = null;
  if (bookTestPattern) {
    rawBook = bookTestPattern[1];
    testNo = parseInt(bookTestPattern[2], 10);
  } else {
    const bM = idStr.match(/\b(20\d{2}|\d{2})\b/) || titleStr.match(/\b(20\d{2}|\d{2})\b/);
    const tM = idStr.match(/-(\d+)(?:-(?:full|section|passage|part|p1|p2))?$/i) || titleStr.match(/test[- ]?(\d+)/i);
    if (bM) rawBook = bM[1];
    if (tM) testNo = parseInt(tM[1], 10);
  }
  if (!rawBook && /\brecent\b/i.test(combined)) {
    rawBook = "2026";
    const tM = idStr.match(/-(\d+)(?:-(?:full|section|passage|part|p1|p2))?$/i) || titleStr.match(/test[- ]?(\d+)/i);
    if (tM) testNo = parseInt(tM[1], 10);
  }
  if (!rawBook || !testNo) return null;
  return { rawBook: String(rawBook), numBook: parseInt(rawBook, 10), testNo, isGT };
}

function buildModuleQuestionReviewList(officialAnswers, userAnswers, existingMistakesObj) {
  const list = [];
  let correctCount = 0;
  const userMap = userAnswers || {};
  const oldMist = (existingMistakesObj && !Array.isArray(existingMistakesObj) && typeof existingMistakesObj === "object")
    ? existingMistakesObj : {};

  for (let q = 1; q <= 40; q++) {
    const qStr = String(q);
    let uRaw = userMap[qStr] !== undefined ? userMap[qStr] : userMap[q];
    if ((uRaw === undefined || (Array.isArray(uRaw) && uRaw.length === 0)) && oldMist[qStr]) {
      uRaw = oldMist[qStr]["Your answer"] !== undefined ? oldMist[qStr]["Your answer"] : oldMist[qStr].userAnswer;
    }
    const uArr = Array.isArray(uRaw) ? uRaw.map(v => String(v).trim()).filter(Boolean) : (uRaw ? [String(uRaw).trim()] : []);
    const oRaw = officialAnswers[qStr] !== undefined ? officialAnswers[qStr] : officialAnswers[q];
    const oArr = Array.isArray(oRaw) ? oRaw.map(v => String(v).trim()).filter(Boolean) : (oRaw ? [String(oRaw).trim()] : []);

    const isCorrect = uArr.some(uVal => {
      const uNorm = uVal.toLowerCase();
      return oArr.some(oVal => oVal.toLowerCase() === uNorm);
    });

    if (isCorrect) correctCount++;
    list.push({
      qNum: q,
      yourAns: uArr.length > 0 ? uArr.join(", ") : "(Not Answered)",
      officialAns: oArr.join(" / ") || "--",
      isCorrect
    });
  }
  return { list, correctCount };
}

// Fetch single test record with dynamic 1-40 question breakdown for review modal
router.get("/student/test-record/:id", async (req, res) => {
  try {
    const rawId = String(req.params.id || "");
    const sessionUser = req.session.user || req.session.candidate;

    if (rawId.startsWith("legacy-")) {
      return res.json({ success: false, isLegacy: true, message: "Legacy summary record" });
    }
    if (!mongoose.Types.ObjectId.isValid(rawId)) {
      return res.status(400).json({ success: false, message: "Invalid record id" });
    }

    let record = await StudentTestRecord.findById(rawId).lean();
    if (!record) {
      return res.status(404).json({ success: false, message: "Record not found" });
    }

    // Ownership check
    if (sessionUser && sessionUser.email) {
      const userEmail = sessionUser.email.toLowerCase().trim();
      if (record.userEmail !== userEmail && record.userEmail !== 'guest@ieltsmockpoint.com' && sessionUser.role !== 'admin') {
        return res.status(403).json({ success: false, message: "Access denied" });
      }
    }

    // Dynamic reconstruction of 1-40 reviews & module metadata
    try {
      const testId = record.testId || record.testNumber || record.mockNumber;
      let testDoc = null;
      if (testId) {
        testDoc = await TestQuestions.findOne({ mockNumber: testId }).lean()
          || await TestQuestions.findOne({ mockNumber: new RegExp('^' + String(testId).replace(/[-\[\]{}()*+?.,\\^$|#\s]/g, '\\$&') + '$', 'i') }).lean();
      }
      if (!testDoc && record.title && !/cambridge|recent/i.test(record.title)) {
        testDoc = await TestQuestions.findOne({ mockNumber: new RegExp(String(record.title).replace(/[-\[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), 'i') }).lean();
      }

      // Daily Exam Reconstruction (Reading & Listening across all 4 daily tracks)
      const dailyMatch = String(record.testId || '').match(/^daily-(\d{4}-\d{2}-\d{2})-(academic-reading|academic-listening|gt-reading|gt-listening)/i);
      if (!testDoc && dailyMatch) {
        try {
          const { getAssembledDailyExam } = require("../utils/dailyExamAssembler");
          const dailyDateKey = dailyMatch[1];
          const dailyTrackKey = dailyMatch[2].toLowerCase();
          const assembled = await getAssembledDailyExam(dailyDateKey, dailyTrackKey);
          if (assembled) {
            if (!record.mistakes || Array.isArray(record.mistakes)) record.mistakes = {};
            if (dailyTrackKey.endsWith("reading")) {
              record.readingPassages = normalizeV2ReadingPassages(assembled.passages);
              record.readingExplanations = normalizeV2Explanations(assembled.answerExplanations || assembled.explanations, assembled.traps);
              record.readingAnswers = assembled.answers;
              record.readingQuestions = normalizeV2QuestionGroups(assembled.questionGroups);
              record.readingTraps = assembled.traps;
              record.readingEvidenceHighlights = assembled.evidenceHighlights;
              if (!Array.isArray(record.mistakes.reading) || record.mistakes.reading.length === 0) {
                const userR = (record.answers && record.answers.reading) ? record.answers.reading : (record.answers || {});
                record.mistakes.reading = buildV2QuestionList(assembled.answers, userR);
              }
            } else {
              record.listeningTranscript = normalizeV2ListeningTranscripts(assembled.transcripts || assembled.transcript);
              record.listeningExplanations = normalizeV2Explanations(assembled.explanations, assembled.traps);
              record.listeningAnswers = assembled.answers;
              record.listeningQuestions = normalizeV2QuestionGroups(assembled.questionGroups);
              record.listeningTraps = assembled.traps;
              if (!Array.isArray(record.mistakes.listening) || record.mistakes.listening.length === 0) {
                const userL = (record.answers && record.answers.listening) ? record.answers.listening : (record.answers || {});
                record.mistakes.listening = buildV2QuestionList(assembled.answers, userL);
              }
            }
          }
        } catch (dailyErr) {
          console.warn("Daily exam review lookup error:", dailyErr.message);
        }
      }

      // Cambridge & Recent V2 DB Lookups (Reading, Listening, Writing — Academic, Recent 2026 & GT) if not in TestQuestions
      const v2Meta = (!testDoc && !dailyMatch) ? parseCambridgeOrRecentMeta(record) : null;
      if (v2Meta) {
        const { rawBook, numBook, testNo, isGT } = v2Meta;
        const modCheck = String(record.module || record.testType || '').toLowerCase();
        const idLower = String(record.testId || '').toLowerCase();
        const bookVariants = isGT
          ? ['gt-' + rawBook, 'GT-' + rawBook, 'gt' + rawBook, numBook, String(rawBook)]
          : [numBook, String(rawBook)];

        // 1. Cambridge / Recent Reading V2 Lookup
        if (!modCheck || modCheck.includes('reading') || idLower.includes('reading')) {
          try {
            const camReadingColl = mongoose.connection.collection('cambridge_reading_v2');
            const camDoc = await camReadingColl.findOne({
              book: { $in: bookVariants },
              $or: [{ testNo }, { testNumber: testNo }]
            });
            if (camDoc) {
              record.readingPassages = normalizeV2ReadingPassages(camDoc.passages);
              record.readingExplanations = normalizeV2Explanations(camDoc.answerExplanations || camDoc.explanations, camDoc.traps);
              record.readingAnswers = camDoc.answers;
              record.readingQuestions = normalizeV2QuestionGroups(camDoc.questionGroups);
              record.readingTraps = camDoc.traps;
              record.readingEvidenceHighlights = camDoc.evidenceHighlights;

              if (!record.mistakes) record.mistakes = {};
              const hasRMistakes = Array.isArray(record.mistakes.reading) && record.mistakes.reading.length > 0;
              if (!hasRMistakes && camDoc.answers) {
                const userR = (record.answers && record.answers.reading) ? record.answers.reading : (record.answers || {});
                record.mistakes.reading = buildV2QuestionList(camDoc.answers, userR);
              }
            }
          } catch (camErr) {
            console.warn("Cambridge Reading lookup error:", camErr.message);
          }
        }

        // 2. Cambridge / Recent Listening V2 Lookup
        if (modCheck.includes('listening') || idLower.includes('listening')) {
          try {
            const camListeningColl = mongoose.connection.collection('cambridge_listening_v2');
            const lDoc = await camListeningColl.findOne({
              book: { $in: bookVariants },
              $or: [{ testNo }, { testNumber: testNo }]
            });
            if (lDoc) {
              record.listeningTranscript = normalizeV2ListeningTranscripts(lDoc.transcripts || lDoc.transcript);
              record.listeningExplanations = normalizeV2Explanations(lDoc.explanations, lDoc.traps);
              record.listeningAnswers = lDoc.answers;
              record.listeningQuestions = normalizeV2QuestionGroups(lDoc.questionGroups);
              record.listeningTraps = lDoc.traps;

              if (!record.mistakes) record.mistakes = {};
              const hasLMist = Array.isArray(record.mistakes.listening) && record.mistakes.listening.length > 0;
              if (!hasLMist && lDoc.answers) {
                const userL = (record.answers && record.answers.listening) ? record.answers.listening : (record.answers || {});
                record.mistakes.listening = buildV2QuestionList(lDoc.answers, userL);
              }
            }
          } catch (lErr) {
            console.warn("Cambridge Listening lookup error:", lErr.message);
          }
        }

        // 3. Cambridge / Recent Writing Lookup
        if (modCheck.includes('writing') || idLower.includes('writing')) {
          try {
            const camWritingColl = mongoose.connection.collection('cambridgewritings');
            const wQuery = isGT ? {
              $or: [
                { book: `gt-${numBook}`, testNo },
                { bookNumber: numBook, testNumber: testNo, testType: "GT" },
                { book: numBook, testNo, testType: "GT" }
              ]
            } : {
              $or: [
                { book: numBook, testNo, testType: { $ne: "GT" } },
                { bookNumber: numBook, testNumber: testNo, testType: { $ne: "GT" } }
              ]
            };
            const wDoc = await camWritingColl.findOne(wQuery);
            if (wDoc && wDoc.writing) {
              record.writingQuestions = wDoc.writing.questions;
              if (wDoc.writing.sampleAnswers) record.writingSampleAnswers = wDoc.writing.sampleAnswers;
            }
          } catch (wErr) {
            console.warn("Cambridge Writing lookup error:", wErr.message);
          }
        }
      }

      // Speaking Test Data Lookup (from data/speakingTests.js)
      if (record.module === 'speaking' || String(record.testType || '').toLowerCase().includes('speaking')) {
        try {
          const speakingTests = require("../data/speakingTests");
          const spMatch = String(record.testId || '').match(/speaking-test-(\d+)/i) || String(record.title || '').match(/test\s*(\d+)/i);
          const spId = spMatch ? Number(spMatch[1]) : 1;
          const spTest = speakingTests.find(t => t.id === spId) || speakingTests[0];
          if (spTest) {
            record.speakingTest = {
              id: spTest.id,
              title: spTest.title,
              part1: spTest.part1,
              part2: spTest.part2,
              part3: spTest.part3
            };
          }
        } catch (spErr) {
          console.warn("Speaking test lookup error:", spErr.message);
        }
      }

      if (testDoc) {
        if (testDoc.listening) {
          if (testDoc.listening.transcript) record.listeningTranscript = testDoc.listening.transcript;
          if (testDoc.listening.explanations) record.listeningExplanations = testDoc.listening.explanations;
          if (testDoc.listening.questions) record.listeningQuestions = testDoc.listening.questions;
          if (testDoc.listening.answers) record.listeningAnswers = testDoc.listening.answers;
        }
        if (testDoc.reading) {
          if (testDoc.reading.explanations) record.readingExplanations = testDoc.reading.explanations;
          if (testDoc.reading.passages) record.readingPassages = testDoc.reading.passages;
          if (testDoc.reading.questions) record.readingQuestions = testDoc.reading.questions;
          if (testDoc.reading.answers) record.readingAnswers = testDoc.reading.answers;
        }
        if (testDoc.writing) {
          if (testDoc.writing.sampleAnswers) record.writingSampleAnswers = testDoc.writing.sampleAnswers;
          if (testDoc.writing.questions) record.writingQuestions = testDoc.writing.questions;
        }

        if (!record.mistakes || Array.isArray(record.mistakes)) record.mistakes = {};
        if (!record.answers) record.answers = {};

        // Dynamic evaluate Listening
        const officialL = testDoc.listening && testDoc.listening.answers;
        const userL = record.answers.listening || {};
        const hasLMistakes = Array.isArray(record.mistakes.listening) && record.mistakes.listening.length === 40;
        const hasAnyLAttempt = Object.keys(userL).length > 0
          || (record.mistakes.listening && !Array.isArray(record.mistakes.listening) && Object.keys(record.mistakes.listening).length > 0)
          || (record.listeningScore !== null && record.listeningScore !== undefined);
        if (officialL && !hasLMistakes && hasAnyLAttempt) {
          const evalL = buildModuleQuestionReviewList(officialL, userL, record.mistakes.listening);
          record.mistakes.listening = evalL.list;
          if (record.listeningScore === null || record.listeningScore === undefined) {
            record.listeningScore = evalL.correctCount;
            record.listeningBand = calcIeltsBand(evalL.correctCount);
          }
        }

        // Dynamic evaluate Reading
        const officialR = testDoc.reading && testDoc.reading.answers;
        const userR = record.answers.reading || {};
        const hasRMistakes = Array.isArray(record.mistakes.reading) && record.mistakes.reading.length === 40;
        const hasAnyRAttempt = Object.keys(userR).length > 0
          || (record.mistakes.reading && !Array.isArray(record.mistakes.reading) && Object.keys(record.mistakes.reading).length > 0)
          || (record.readingScore !== null && record.readingScore !== undefined);
        if (officialR && !hasRMistakes && hasAnyRAttempt) {
          const evalR = buildModuleQuestionReviewList(officialR, userR, record.mistakes.reading);
          record.mistakes.reading = evalR.list;
          if (record.readingScore === null || record.readingScore === undefined) {
            record.readingScore = evalR.correctCount;
            const isGTMock = /^General/i.test(String(record.testId || "")) || /General/i.test(String(record.testType || ""));
            record.readingBand = calcIeltsBand(evalR.correctCount, isGTMock);
          }
        }

        // Update overallBand if needed
        const bands = [record.listeningBand, record.readingBand, record.writingBand, record.speakingBand].filter(b => typeof b === 'number' && b > 0);
        if (bands.length > 0 && (!record.overallBand || record.overallBand === 0)) {
          const rawAvg = bands.reduce((a, b) => a + b, 0) / bands.length;
          record.overallBand = Math.round(rawAvg * 2) / 2;
        }

        // Persist evaluated mistakes back to DB so subsequent loads are instant
        await StudentTestRecord.findByIdAndUpdate(record._id, {
          mistakes: record.mistakes,
          answers: record.answers,
          listeningScore: record.listeningScore,
          listeningBand: record.listeningBand,
          readingScore: record.readingScore,
          readingBand: record.readingBand,
          overallBand: record.overallBand
        });
      }
    } catch (evalErr) {
      console.warn("Dynamic test record evaluation warning:", evalErr.message);
    }

    return res.json({ success: true, record });
  } catch (err) {
    console.error("Fetch test record error:", err);
    return res.status(500).json({ error: "Failed to load test record" });
  }
});

function isNonEmptyData(val) {
  if (!val) return false;
  if (Array.isArray(val)) return val.length > 0;
  if (typeof val === "object") return Object.keys(val).length > 0;
  return true;
}

function mergeNonEmptyRecordMaps(existingMap, incomingMap) {
  const base = (existingMap && !Array.isArray(existingMap) && typeof existingMap === "object") ? Object.assign({}, existingMap) : {};
  if (!incomingMap || typeof incomingMap !== "object" || Array.isArray(incomingMap)) return base;
  Object.keys(incomingMap).forEach(k => {
    if (isNonEmptyData(incomingMap[k])) {
      base[k] = incomingMap[k];
    }
  });
  return base;
}

// Record test completion endpoint (Final Submittal & Band Scoring)
router.post("/student/record-test", async (req, res) => {
  try {
    const sessionUser = req.session.user || req.session.candidate;
    const userEmail = (sessionUser && sessionUser.email ? sessionUser.email : (req.body.email || "")).toLowerCase().trim();

    if (!userEmail || userEmail === "guest@ieltsmockpoint.com") {
      try {
        const b = req.body || {};
        const guestStatus = (b.status === "in-progress" || b.status === "in_progress") ? "in-progress" : "completed";
        const guestBands = [b.listeningBand, b.readingBand, b.writingBand, b.speakingBand]
          .map(Number)
          .filter(v => !isNaN(v) && v > 0);
        const calcBand = b.overallBand
          ? Number(b.overallBand)
          : (guestBands.length ? Math.round((guestBands.reduce((a, c) => a + c, 0) / guestBands.length) * 2) / 2 : null);
        const sKey = String(req.sessionID || "guest").slice(0, 48);
        const tId = String(b.testId || "");
        const guestPayload = {
          sessionKey: sKey,
          testType: String(b.testType || "Full Mock"),
          module: b.module || null,
          testId: tId,
          title: String(b.title || b.testId || "IELTS Test"),
          listeningBand: b.listeningBand != null ? Number(b.listeningBand) : null,
          readingBand: b.readingBand != null ? Number(b.readingBand) : null,
          writingBand: b.writingBand != null ? Number(b.writingBand) : null,
          speakingBand: b.speakingBand != null ? Number(b.speakingBand) : null,
          overallBand: calcBand,
          status: guestStatus,
          completedAt: new Date()
        };
        if (tId) {
          await GuestTestAttempt.findOneAndUpdate(
            { sessionKey: sKey, testId: tId },
            { $set: guestPayload },
            { upsert: true, new: true }
          );
        } else {
          await GuestTestAttempt.create(guestPayload);
        }
      } catch (gErr) {
        console.warn("GuestTestAttempt log notice:", gErr.message);
      }
      return res.json({ success: true, savedTo: "local-only", message: "Guest session - not saved to database" });
    }

    const {
      recordId,
      testType,
      module: modName,
      testId,
      title,
      totalQuestions,
      listeningScore,
      readingScore,
      writingScore,
      speakingScore,
      listeningBand,
      readingBand,
      writingBand,
      speakingBand,
      overallBand,
      totalWords,
      feedback,
      mistakes,
      answers
    } = req.body;

    const detectedMod = modName !== undefined ? modName : (testType && testType.toLowerCase().includes('reading') ? 'reading' : (testType && testType.toLowerCase().includes('listening') ? 'listening' : (testType && testType.toLowerCase().includes('writing') ? 'writing' : (testType && testType.toLowerCase().includes('speaking') ? 'speaking' : null))));
    const currentId = testId || 'mock-' + Date.now();

    let record = null;
    if (recordId && mongoose.Types.ObjectId.isValid(String(recordId))) {
      const existingById = await StudentTestRecord.findById(recordId);
      if (existingById && existingById.userEmail === userEmail) {
        record = existingById;
      }
    }

    // Look for a recent same-test completed session (within 6h) or in-progress record so Full Mock L+R+W stay together
    if (!record && userEmail && currentId) {
      const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
      record = await StudentTestRecord.findOne({
        userEmail,
        testId: currentId,
        lastSavedAt: { $gte: sixHoursAgo }
      }).sort({ completedAt: -1, lastSavedAt: -1, createdAt: -1 });
      if (!record) {
        record = await StudentTestRecord.findOne({ userEmail, testId: currentId, status: "in-progress" }).sort({ lastSavedAt: -1 });
      }
    }

    if (!record) {
      record = new StudentTestRecord({ userEmail, testId: currentId });
    }

    record.status = "completed";
    if (testType) record.testType = testType;
    else if (!record.testType) record.testType = 'Full Mock';
    if (detectedMod !== undefined && detectedMod !== null && !record.module) record.module = detectedMod;
    else if (!testType || !String(testType).toLowerCase().includes('full')) {
      if (detectedMod) record.module = detectedMod;
    }
    record.title = title || record.title || (/^General-UKA-FINAL-/i.test(currentId) ? currentId.replace(/^General-UKA-FINAL-/i, "General IELTS Mock ") : currentId.replace(/-UKA-FINAL-/i, " Mock Test "));
    if (totalQuestions !== undefined && totalQuestions !== null) record.totalQuestions = Number(totalQuestions) || record.totalQuestions;
    if (listeningScore !== undefined && listeningScore !== null) record.listeningScore = Number(listeningScore);
    if (readingScore !== undefined && readingScore !== null) record.readingScore = Number(readingScore);
    if (writingScore !== undefined && writingScore !== null) record.writingScore = Number(writingScore);
    if (listeningBand !== undefined && listeningBand !== null) record.listeningBand = Number(listeningBand);
    if (readingBand !== undefined && readingBand !== null) record.readingBand = Number(readingBand);
    if (writingBand !== undefined && writingBand !== null) record.writingBand = Number(writingBand);
    if (speakingScore !== undefined && speakingScore !== null) record.speakingScore = Number(speakingScore);
    if (speakingBand !== undefined && speakingBand !== null) record.speakingBand = Number(speakingBand);
    if (overallBand !== undefined && overallBand !== null) record.overallBand = Number(overallBand);
    if (totalWords !== undefined && totalWords !== null && Number(totalWords) > 0) record.totalWords = Number(totalWords);
    if (isNonEmptyData(feedback)) record.feedback = mergeNonEmptyRecordMaps(record.feedback, feedback);
    record.mistakes = mergeNonEmptyRecordMaps(record.mistakes, mistakes);
    record.answers = mergeNonEmptyRecordMaps(record.answers, answers);

    // Recompute overall band from available modules if needed
    const finalBands = [record.listeningBand, record.readingBand, record.writingBand, record.speakingBand].filter(b => typeof b === 'number' && b > 0);
    if (finalBands.length > 0 && (!record.overallBand || overallBand === undefined || overallBand === null)) {
      record.overallBand = Math.round((finalBands.reduce((a, b) => a + b, 0) / finalBands.length) * 2) / 2;
    }

    const now = new Date();
    if (!record.completedAt) record.completedAt = now;
    record.lastSavedAt = now;

    record.markModified("feedback");
    record.markModified("mistakes");
    record.markModified("answers");

    await record.save();
    await StudentTestRecord.deleteMany({
      userEmail,
      testId: currentId,
      status: "in-progress",
      _id: { $ne: record._id }
    });

    return res.json({ success: true, recordId: record._id });
  } catch (err) {
    console.error("Error recording test:", err);
    return res.status(500).json({ error: "Failed to record test" });
  }
});

// =========================================================================
// ADMIN LIVE WEBSITE OVERSIGHT & PRODUCT INTELLIGENCE ENGINE (v2)
// =========================================================================
router.get("/admin/live-analytics", requireAdminAuth, async (req, res) => {
  try {
    const range = String(req.query.range || "today").toLowerCase();
    const statusFilter = String(req.query.status || "all").toLowerCase(); // "all" | "completed" | "in-progress"
    const fromParam = String(req.query.from || "").trim();
    const toParam = String(req.query.to || "").trim();

    // Bangladesh Time (UTC+6) day boundaries
    const BD_OFFSET_MS = 6 * 60 * 60 * 1000;
    const DAY_MS = 24 * 60 * 60 * 1000;
    const nowUtc = new Date();
    const nowBd = new Date(nowUtc.getTime() + BD_OFFSET_MS);
    const startOfTodayBdUtc = new Date(
      Date.UTC(nowBd.getUTCFullYear(), nowBd.getUTCMonth(), nowBd.getUTCDate()) - BD_OFFSET_MS
    );

    const toBdDateKey = (dt) => {
      const d = new Date(new Date(dt).getTime() + BD_OFFSET_MS);
      return d.toISOString().slice(0, 10);
    };
    const toBdHour = (dt) => {
      const d = new Date(new Date(dt).getTime() + BD_OFFSET_MS);
      return d.getUTCHours(); // 0..23 in BD Time
    };

    let startDate = null;
    let endDate = null;
    let prevStartDate = null;
    let prevEndDate = null;
    let prevLabel = "";

    if (range === "today") {
      startDate = startOfTodayBdUtc;
      // Compare elapsed portion or full yesterday; comparing against Yesterday gives clear daily benchmark
      prevStartDate = new Date(startOfTodayBdUtc.getTime() - DAY_MS);
      prevEndDate = new Date(startOfTodayBdUtc.getTime() - 1);
      prevLabel = "vs Yesterday";
    } else if (range === "yesterday") {
      startDate = new Date(startOfTodayBdUtc.getTime() - DAY_MS);
      endDate = new Date(startOfTodayBdUtc.getTime() - 1);
      prevStartDate = new Date(startOfTodayBdUtc.getTime() - 2 * DAY_MS);
      prevEndDate = new Date(startOfTodayBdUtc.getTime() - DAY_MS - 1);
      prevLabel = "vs Day Before";
    } else if (range === "7d") {
      startDate = new Date(startOfTodayBdUtc.getTime() - 6 * DAY_MS);
      prevStartDate = new Date(startOfTodayBdUtc.getTime() - 13 * DAY_MS);
      prevEndDate = new Date(startDate.getTime() - 1);
      prevLabel = "vs Prev 7 Days";
    } else if (range === "30d") {
      startDate = new Date(startOfTodayBdUtc.getTime() - 29 * DAY_MS);
      prevStartDate = new Date(startOfTodayBdUtc.getTime() - 59 * DAY_MS);
      prevEndDate = new Date(startDate.getTime() - 1);
      prevLabel = "vs Prev 30 Days";
    } else if (range === "custom") {
      if (fromParam) {
        const [y, m, d] = fromParam.split("-").map(Number);
        if (y && m && d) startDate = new Date(Date.UTC(y, m - 1, d) - BD_OFFSET_MS);
      }
      if (toParam) {
        const [y, m, d] = toParam.split("-").map(Number);
        if (y && m && d) endDate = new Date(Date.UTC(y, m - 1, d + 1) - BD_OFFSET_MS - 1);
      }
      if (startDate && endDate && endDate >= startDate) {
        const spanMs = endDate.getTime() - startDate.getTime() + 1;
        prevStartDate = new Date(startDate.getTime() - spanMs);
        prevEndDate = new Date(startDate.getTime() - 1);
        prevLabel = "vs Prev Period";
      }
    }

    // Query window covers both current & previous comparison period in one fast DB round-trip
    const queryFloor = prevStartDate || startDate;
    const dateCond = {};
    if (queryFloor) dateCond.$gte = queryFloor;
    if (endDate) dateCond.$lte = endDate;
    const hasDateFilter = Object.keys(dateCond).length > 0;

    const recordQuery = hasDateFilter
      ? { $or: [{ completedAt: dateCond }, { lastSavedAt: dateCond }, { createdAt: dateCond }] }
      : {};
    const guestQuery = hasDateFilter ? { completedAt: dateCond } : {};
    const accountDateQuery = hasDateFilter ? { createdAt: dateCond } : {};
    const aiDateQuery = hasDateFilter ? { updatedAt: dateCond } : {};

    const [
      rawRecords,
      guestAttempts,
      accountDocsWindow,
      totalAccounts,
      premiumAccounts,
      aiUsageWindow,
      aiEvalLogs
    ] = await Promise.all([
      StudentTestRecord.find(recordQuery, {
        userEmail: 1,
        testId: 1,
        title: 1,
        testType: 1,
        module: 1,
        overallBand: 1,
        listeningBand: 1,
        readingBand: 1,
        writingBand: 1,
        speakingBand: 1,
        status: 1,
        lastSavedAt: 1,
        completedAt: 1,
        createdAt: 1
      }).lean(),
      GuestTestAttempt.find(guestQuery).lean(),
      Account.find(accountDateQuery, { createdAt: 1 }).lean(),
      Account.countDocuments({}),
      Account.countDocuments({
        isPremium: true,
        $or: [{ premiumExpiresAt: null }, { premiumExpiresAt: { $gt: nowUtc } }]
      }),
      DailyAiUsage.find(aiDateQuery, { writingCount: 1, speakingCount: 1, totalCount: 1, date: 1, updatedAt: 1 }).lean(),
      require("../models/AiEvalLog").find(hasDateFilter ? { createdAt: dateCond } : {}).sort({ createdAt: -1 }).limit(500).lean()
    ]);

    const inWindow = (ts, s, e) => {
      if (s && ts < s.getTime()) return false;
      if (e && ts > e.getTime()) return false;
      return true;
    };

    const classifyRecord = (r) => {
      const idStr = String(r.testId || "");
      const titleStr = String(r.title || "");
      const typeStr = String(r.testType || "");
      const modStr = String(r.module || "").toLowerCase();
      const combined = `${idStr} ${titleStr} ${typeStr} ${modStr}`.toLowerCase();
      const isGT = /\bgt\b|general/i.test(combined);

      let skill = "multi";
      if (modStr.includes("listen") || /listening/i.test(combined)) skill = "listening";
      else if (modStr.includes("read") || /reading/i.test(combined)) skill = "reading";
      else if (modStr.includes("writ") || /writing/i.test(combined)) skill = "writing";
      else if (modStr.includes("speak") || /speaking/i.test(combined)) skill = "speaking";

      let catKey = "full";
      let catLabel = "Full Mock";
      let featureKey = "full_academic";
      let isPart = false;

      if (/^daily[-_]|daily\s*exam/i.test(combined)) {
        catKey = "daily";
        catLabel = isGT ? "Daily Exam (GT)" : "Daily Exam (Academic)";
        featureKey = "daily_exams";
      } else if (/^practice[-_]|practice\s*hub|question\s*type|practice\s*bank/i.test(combined)) {
        catKey = "hub";
        catLabel = "Practice Hub";
        featureKey = "practice_hub";
      } else if ((/recent|[-_]2026[-_]/i.test(combined)) && !/full\s*mock/i.test(typeStr)) {
        catKey = "recent";
        catLabel = `Recent ${skill.charAt(0).toUpperCase() + skill.slice(1)}`;
        featureKey = skill === "reading" ? "recent_reading" : (skill === "writing" ? "recent_writing" : "recent_listening");
      } else if (skill === "speaking" || /^speaking[-_]/i.test(idStr)) {
        catKey = "speaking";
        catLabel = "AI Speaking";
        featureKey = "ai_speaking";
      } else if (/cambridge/i.test(combined)) {
        catKey = "cambridge";
        catLabel = isGT ? "Cambridge GT" : "Cambridge Academic";
        isPart = /section|passage|part|[-_]p[12]$|\(q\d+/i.test(`${idStr} ${titleStr} ${typeStr}`);
        if (isGT) {
          featureKey = skill === "reading" ? "cam_gt_reading" : (skill === "writing" ? "cam_gt_writing" : "cam_gt_listening");
        } else {
          featureKey = skill === "reading" ? "cam_ac_reading" : (skill === "writing" ? "cam_ac_writing" : "cam_ac_listening");
        }
      } else {
        catKey = "full";
        if (isGT) {
          catLabel = "Full Mock (GT)";
          featureKey = "full_gt";
        } else if (/premium/i.test(combined)) {
          catLabel = "Full Mock (Premium)";
          featureKey = "full_premium";
        } else {
          catLabel = "Full Mock (Academic)";
          featureKey = "full_academic";
        }
      }

      const rawBand = Number(r.overallBand || r.readingBand || r.listeningBand || r.writingBand || r.speakingBand || 0);
      return { idStr, titleStr, typeStr, skill, isGT, catKey, catLabel, featureKey, isPart, rawBand: rawBand > 0 ? rawBand : 0 };
    };

    // Split into current period vs previous comparison period
    const unified = [];
    const prevCounts = { totalTests: 0, fullMocks: 0, cambridge: 0, recent: 0, newSignups: 0, aiCalls: 0 };

    for (const r of rawRecords) {
      const st = r.status === "in-progress" ? "in-progress" : "completed";
      if (statusFilter === "completed" && st !== "completed") continue;
      if (statusFilter === "in-progress" && st !== "in-progress") continue;

      const evTime = st === "completed"
        ? (r.completedAt || r.lastSavedAt || r.createdAt)
        : (r.lastSavedAt || r.createdAt || r.completedAt);
      if (!evTime) continue;
      const ts = new Date(evTime).getTime();

      if (inWindow(ts, startDate, endDate)) {
        unified.push({ ...r, _status: st, _isGuest: false, _evTime: new Date(ts) });
      } else if (prevStartDate && inWindow(ts, prevStartDate, prevEndDate)) {
        prevCounts.totalTests++;
        const c = classifyRecord(r);
        if (c.catKey === "full") prevCounts.fullMocks++;
        else if (c.catKey === "cambridge") prevCounts.cambridge++;
        else if (c.catKey === "recent") prevCounts.recent++;
      }
    }

    for (const g of guestAttempts) {
      const gst = g.status === "in-progress" ? "in-progress" : "completed";
      if (statusFilter === "completed" && gst !== "completed") continue;
      if (statusFilter === "in-progress" && gst !== "in-progress") continue;
      const evTime = g.completedAt || g.createdAt;
      if (!evTime) continue;
      const ts = new Date(evTime).getTime();
      if (inWindow(ts, startDate, endDate)) {
        unified.push({ ...g, userEmail: "Guest Visitor", _status: gst, _isGuest: true, _evTime: new Date(ts) });
      } else if (prevStartDate && inWindow(ts, prevStartDate, prevEndDate)) {
        prevCounts.totalTests++;
      }
    }

    const newAccountsDocs = [];
    for (const acc of accountDocsWindow) {
      const ts = acc.createdAt ? new Date(acc.createdAt).getTime() : 0;
      if (ts && inWindow(ts, startDate, endDate)) newAccountsDocs.push(acc);
      else if (ts && prevStartDate && inWindow(ts, prevStartDate, prevEndDate)) prevCounts.newSignups++;
    }

    let writingApiCalls = 0;
    let speakingApiCalls = 0;
    let totalApiCalls = 0;
    for (const u of aiUsageWindow) {
      const ts = u.updatedAt ? new Date(u.updatedAt).getTime() : 0;
      const w = Number(u.writingCount || 0);
      const s = Number(u.speakingCount || 0);
      const tot = Number(u.totalCount || w + s);
      if (!hasDateFilter || inWindow(ts, startDate, endDate)) {
        writingApiCalls += w;
        speakingApiCalls += s;
        totalApiCalls += tot;
      } else if (prevStartDate && inWindow(ts, prevStartDate, prevEndDate)) {
        prevCounts.aiCalls += tot;
      }
    }

    unified.sort((a, b) => b._evTime.getTime() - a._evTime.getTime());

    // 15 Product Features Registry (ensures even 0-usage features appear at the bottom so admin sees what is underused!)
    const FEATURE_CATALOG = [
      { key: "cam_ac_listening", label: "Cambridge Academic Listening", group: "Cambridge", track: "Academic", filterCat: "cambridge" },
      { key: "cam_ac_reading", label: "Cambridge Academic Reading", group: "Cambridge", track: "Academic", filterCat: "cambridge" },
      { key: "cam_ac_writing", label: "Cambridge Academic Writing", group: "Cambridge", track: "Academic", filterCat: "cambridge" },
      { key: "cam_gt_listening", label: "Cambridge GT Listening", group: "Cambridge", track: "GT", filterCat: "cambridge" },
      { key: "cam_gt_reading", label: "Cambridge GT Reading", group: "Cambridge", track: "GT", filterCat: "cambridge" },
      { key: "cam_gt_writing", label: "Cambridge GT Writing", group: "Cambridge", track: "GT", filterCat: "cambridge" },
      { key: "recent_listening", label: "Recent Actual Listening (2026)", group: "Recent", track: "Academic", filterCat: "recent" },
      { key: "recent_reading", label: "Recent Actual Reading (2026)", group: "Recent", track: "Academic", filterCat: "recent" },
      { key: "recent_writing", label: "Recent Actual Writing (2026)", group: "Recent", track: "Academic", filterCat: "recent" },
      { key: "full_academic", label: "Full Mock (Academic Regular)", group: "Full Mock", track: "Academic", filterCat: "full" },
      { key: "full_premium", label: "Full Mock (Academic Premium)", group: "Full Mock", track: "Academic", filterCat: "full" },
      { key: "full_gt", label: "Full Mock (General Training)", group: "Full Mock", track: "GT", filterCat: "full" },
      { key: "ai_speaking", label: "AI Speaking Examiner", group: "AI Speaking", track: "Both", filterCat: "speaking" },
      { key: "practice_hub", label: "Practice Hub (Question Types)", group: "Practice Hub", track: "Academic", filterCat: "hub" },
      { key: "daily_exams", label: "Daily Scheduled Exams", group: "Daily Exam", track: "Both", filterCat: "daily" }
    ];
    const featureMap = new Map();
    for (const f of FEATURE_CATALOG) {
      featureMap.set(f.key, { ...f, total: 0, completed: 0, inProgress: 0, bandSum: 0, bandCount: 0 });
    }

    const skillStats = {
      listening: { key: "listening", label: "Listening", count: 0, bandSum: 0, bandCount: 0 },
      reading: { key: "reading", label: "Reading", count: 0, bandSum: 0, bandCount: 0 },
      writing: { key: "writing", label: "Writing", count: 0, bandSum: 0, bandCount: 0 },
      speaking: { key: "speaking", label: "Speaking", count: 0, bandSum: 0, bandCount: 0 }
    };

    const hourlyBuckets = Array.from({ length: 24 }, (_, h) => ({
      hour: h,
      label: h === 0 ? "12 AM" : (h < 12 ? `${h} AM` : (h === 12 ? "12 PM" : `${h - 12} PM`)),
      count: 0
    }));

    const bandDist = {
      below5: { label: "< 5.0", count: 0 },
      b5to55: { label: "5.0 – 5.5", count: 0 },
      b6to65: { label: "6.0 – 6.5", count: 0 },
      b7to75: { label: "7.0 – 7.5", count: 0 },
      b8plus: { label: "8.0 – 9.0", count: 0 }
    };

    const testPopMap = new Map(); // normalized test title -> { title, categoryLabel, track, total, completed, bandSum, bandCount }
    const studentMap = new Map(); // email -> { email, total, completed, bandSum, bandCount, lastAt, favCounts }

    const stats = {
      totalTests: unified.length,
      completedTests: 0,
      inProgressTests: 0,
      users: {
        newSignups: newAccountsDocs.length,
        uniqueActiveStudents: 0,
        registeredTests: 0,
        guestTests: 0,
        totalAccounts,
        premiumAccounts
      },
      fullMocks: { total: 0, completed: 0, inProgress: 0, academic: 0, premium: 0, gt: 0, listening: 0, reading: 0, writing: 0, combined: 0 },
      cambridge: {
        total: 0,
        completed: 0,
        inProgress: 0,
        academic: { total: 0, reading: 0, listening: 0, writing: 0, fullTests: 0, partPractice: 0 },
        gt: { total: 0, reading: 0, listening: 0, writing: 0, fullTests: 0, partPractice: 0 }
      },
      recent: { total: 0, completed: 0, inProgress: 0, reading: 0, listening: 0, writing: 0 },
      dailyExams: { total: 0, completed: 0, inProgress: 0, academic: 0, gt: 0 },
      practiceHub: { total: 0, completed: 0, inProgress: 0, reading: 0, listening: 0, writing: 0 },
      speaking: { total: 0, completed: 0, inProgress: 0, fullTest: 0, part1: 0, part2: 0, part3: 0 },
      aiEvaluations: { writingRecords: 0, speakingRecords: 0, writingApiCalls, speakingApiCalls, totalApiCalls },
      aiHealth: null
    };

    const uniqueEmails = new Set();
    const dailyMap = new Map();
    const ensureDay = (key) => {
      if (!dailyMap.has(key)) {
        dailyMap.set(key, { date: key, total: 0, fullMocks: 0, cambridge: 0, recent: 0, other: 0, newSignups: 0 });
      }
      return dailyMap.get(key);
    };

    if (range === "7d" || range === "30d") {
      const days = range === "7d" ? 7 : 30;
      for (let i = days - 1; i >= 0; i--) {
        ensureDay(toBdDateKey(new Date(startOfTodayBdUtc.getTime() - i * DAY_MS)));
      }
    } else if (range === "today" || range === "yesterday") {
      ensureDay(toBdDateKey(startDate));
    }

    for (const acc of newAccountsDocs) {
      if (acc.createdAt) ensureDay(toBdDateKey(acc.createdAt)).newSignups++;
    }

    let totalBandSum = 0;
    let totalBandCount = 0;
    const feed = [];

    for (const r of unified) {
      const isComp = r._status === "completed";
      if (isComp) stats.completedTests++;
      else stats.inProgressTests++;

      const emailNorm = r.userEmail ? String(r.userEmail).toLowerCase() : "";
      if (r._isGuest) {
        stats.users.guestTests++;
      } else {
        stats.users.registeredTests++;
        if (emailNorm) uniqueEmails.add(emailNorm);
      }

      const c = classifyRecord(r);
      const dayBucket = ensureDay(toBdDateKey(r._evTime));
      dayBucket.total++;
      hourlyBuckets[toBdHour(r._evTime)].count++;

      // Feature popularity registry
      const fEntry = featureMap.get(c.featureKey);
      if (fEntry) {
        fEntry.total++;
        if (isComp) fEntry.completed++; else fEntry.inProgress++;
        if (c.rawBand > 0) { fEntry.bandSum += c.rawBand; fEntry.bandCount++; }
      }

      // 4-Skill distribution
      if (skillStats[c.skill]) {
        skillStats[c.skill].count++;
        if (c.rawBand > 0) {
          skillStats[c.skill].bandSum += c.rawBand;
          skillStats[c.skill].bandCount++;
        }
      } else {
        // Multi-module Full Mock record contributes to individual skills that have bands
        if (Number(r.listeningBand) > 0) { skillStats.listening.count++; skillStats.listening.bandSum += Number(r.listeningBand); skillStats.listening.bandCount++; }
        if (Number(r.readingBand) > 0) { skillStats.reading.count++; skillStats.reading.bandSum += Number(r.readingBand); skillStats.reading.bandCount++; }
        if (Number(r.writingBand) > 0) { skillStats.writing.count++; skillStats.writing.bandSum += Number(r.writingBand); skillStats.writing.bandCount++; }
        if (Number(r.speakingBand) > 0) { skillStats.speaking.count++; skillStats.speaking.bandSum += Number(r.speakingBand); skillStats.speaking.bandCount++; }
      }

      // Band distribution
      if (c.rawBand > 0) {
        totalBandSum += c.rawBand;
        totalBandCount++;
        if (c.rawBand < 5.0) bandDist.below5.count++;
        else if (c.rawBand < 6.0) bandDist.b5to55.count++;
        else if (c.rawBand < 7.0) bandDist.b6to65.count++;
        else if (c.rawBand < 8.0) bandDist.b7to75.count++;
        else bandDist.b8plus.count++;
      }

      // Top specific tests aggregation
      const cleanTitle = (c.titleStr || c.idStr || "IELTS Test").trim();
      const testKey = `${c.catKey}::${cleanTitle.toLowerCase()}`;
      if (!testPopMap.has(testKey)) {
        testPopMap.set(testKey, {
          title: cleanTitle,
          categoryKey: c.catKey,
          categoryLabel: c.catLabel,
          track: c.isGT ? "GT" : "Academic",
          total: 0,
          completed: 0,
          bandSum: 0,
          bandCount: 0
        });
      }
      const tEntry = testPopMap.get(testKey);
      tEntry.total++;
      if (isComp) tEntry.completed++;
      if (c.rawBand > 0) { tEntry.bandSum += c.rawBand; tEntry.bandCount++; }

      // Top active students aggregation
      if (!r._isGuest && emailNorm) {
        if (!studentMap.has(emailNorm)) {
          studentMap.set(emailNorm, {
            email: r.userEmail,
            total: 0,
            completed: 0,
            bandSum: 0,
            bandCount: 0,
            lastAt: r._evTime,
            catCounts: {}
          });
        }
        const sEntry = studentMap.get(emailNorm);
        sEntry.total++;
        if (isComp) sEntry.completed++;
        if (c.rawBand > 0) { sEntry.bandSum += c.rawBand; sEntry.bandCount++; }
        if (r._evTime > sEntry.lastAt) sEntry.lastAt = r._evTime;
        sEntry.catCounts[c.catLabel] = (sEntry.catCounts[c.catLabel] || 0) + 1;
      }

      // Category rollups
      if (c.catKey === "daily") {
        stats.dailyExams.total++;
        if (isComp) stats.dailyExams.completed++; else stats.dailyExams.inProgress++;
        if (c.isGT) stats.dailyExams.gt++; else stats.dailyExams.academic++;
        dayBucket.other++;
      } else if (c.catKey === "hub") {
        stats.practiceHub.total++;
        if (isComp) stats.practiceHub.completed++; else stats.practiceHub.inProgress++;
        if (c.skill === "reading") stats.practiceHub.reading++;
        else if (c.skill === "listening") stats.practiceHub.listening++;
        else if (c.skill === "writing") stats.practiceHub.writing++;
        dayBucket.other++;
      } else if (c.catKey === "recent") {
        stats.recent.total++;
        if (isComp) stats.recent.completed++; else stats.recent.inProgress++;
        if (c.skill === "reading") stats.recent.reading++;
        else if (c.skill === "listening") stats.recent.listening++;
        else if (c.skill === "writing") stats.recent.writing++;
        dayBucket.recent++;
      } else if (c.catKey === "speaking") {
        stats.aiEvaluations.speakingRecords++;
        stats.speaking.total++;
        if (isComp) stats.speaking.completed++; else stats.speaking.inProgress++;
        const spMeta = `${c.idStr} ${cleanTitle} ${r.testType || ""}`.toLowerCase();
        if (/part\s*1|[-_]p1\b/i.test(spMeta)) stats.speaking.part1++;
        else if (/part\s*2|[-_]p2\b/i.test(spMeta)) stats.speaking.part2++;
        else if (/part\s*3|[-_]p3\b/i.test(spMeta)) stats.speaking.part3++;
        else stats.speaking.fullTest++;
        dayBucket.other++;
      } else if (c.catKey === "cambridge") {
        stats.cambridge.total++;
        if (isComp) stats.cambridge.completed++; else stats.cambridge.inProgress++;
        const bucket = c.isGT ? stats.cambridge.gt : stats.cambridge.academic;
        bucket.total++;
        if (c.skill === "reading") bucket.reading++;
        else if (c.skill === "listening") bucket.listening++;
        else if (c.skill === "writing") bucket.writing++;
        if (c.isPart) bucket.partPractice++; else bucket.fullTests++;
        dayBucket.cambridge++;
      } else {
        stats.fullMocks.total++;
        if (isComp) stats.fullMocks.completed++; else stats.fullMocks.inProgress++;
        if (c.isGT) stats.fullMocks.gt++;
        else if (c.featureKey === "full_premium") stats.fullMocks.premium++;
        else stats.fullMocks.academic++;
        if (c.skill === "listening") stats.fullMocks.listening++;
        else if (c.skill === "reading") stats.fullMocks.reading++;
        else if (c.skill === "writing") stats.fullMocks.writing++;
        else stats.fullMocks.combined++;
        dayBucket.fullMocks++;
      }

      if (Number(r.writingBand) > 0) stats.aiEvaluations.writingRecords++;
      if (Number(r.speakingBand) > 0 && c.catKey !== "speaking") stats.aiEvaluations.speakingRecords++;

      if (feed.length < 250) {
        feed.push({
          id: String(r._id || ""),
          userEmail: r.userEmail || "Guest Visitor",
          isGuest: Boolean(r._isGuest),
          title: cleanTitle,
          testId: c.idStr,
          categoryKey: c.catKey,
          categoryLabel: c.catLabel,
          featureKey: c.featureKey,
          track: c.isGT ? "GT" : "Academic",
          module: c.skill,
          status: r._status,
          band: c.rawBand ? c.rawBand.toFixed(1) : "--",
          at: r._evTime
        });
      }
    }

    stats.users.uniqueActiveStudents = uniqueEmails.size;

    // Aggregate AI Health & Failure Telemetry
    const aiHealth = {
      writing: { total: 0, success: 0, failed: 0, avgMs: 0, _msSum: 0, _msCnt: 0 },
      speaking: { total: 0, success: 0, failed: 0, avgMs: 0, _msSum: 0, _msCnt: 0 },
      transcribe: { total: 0, success: 0, failed: 0, avgMs: 0, _msSum: 0, _msCnt: 0 },
      totalCalls: 0,
      totalSuccess: 0,
      totalFailed: 0,
      successRatePct: 100,
      models: [],
      recentErrors: []
    };
    const modelMap = new Map();
    for (const log of (aiEvalLogs || [])) {
      const t = log.type === "speaking" ? "speaking" : (log.type === "transcribe" ? "transcribe" : "writing");
      const bucket = aiHealth[t];
      bucket.total++;
      aiHealth.totalCalls++;
      if (log.status === "success") {
        bucket.success++;
        aiHealth.totalSuccess++;
      } else {
        bucket.failed++;
        aiHealth.totalFailed++;
        if (aiHealth.recentErrors.length < 15) {
          aiHealth.recentErrors.push({
            type: t,
            provider: log.provider || "error",
            model: log.model || "",
            error: log.error || "Unknown AI error",
            testId: log.testId || "",
            part: log.part || "",
            userEmail: log.userEmail || "Guest",
            at: log.createdAt
          });
        }
      }
      const dMs = Number(log.durationMs || 0);
      if (dMs > 0) {
        bucket._msSum += dMs;
        bucket._msCnt++;
      }
      const mKey = `${log.provider || "unknown"}:${log.model || "unknown"}`;
      if (!modelMap.has(mKey)) {
        modelMap.set(mKey, { provider: log.provider || "unknown", model: log.model || "unknown", count: 0, success: 0, failed: 0 });
      }
      const mEntry = modelMap.get(mKey);
      mEntry.count++;
      if (log.status === "success") mEntry.success++; else mEntry.failed++;
    }
    ["writing", "speaking", "transcribe"].forEach((k) => {
      const b = aiHealth[k];
      b.avgMs = b._msCnt ? Math.round(b._msSum / b._msCnt) : 0;
      delete b._msSum;
      delete b._msCnt;
    });
    aiHealth.successRatePct = aiHealth.totalCalls > 0
      ? Math.round((aiHealth.totalSuccess / aiHealth.totalCalls) * 100)
      : 100;
    aiHealth.models = Array.from(modelMap.values()).sort((a, b) => b.count - a.count);
    stats.aiHealth = aiHealth;

    const dailySeries = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

    // Finalize Feature Popularity Ranking (Most Used -> Least Used)
    const grandTotal = Math.max(1, stats.totalTests);
    const featureRanking = Array.from(featureMap.values())
      .map(f => ({
        key: f.key,
        label: f.label,
        group: f.group,
        track: f.track,
        filterCat: f.filterCat,
        total: f.total,
        completed: f.completed,
        inProgress: f.inProgress,
        sharePct: stats.totalTests > 0 ? Number(((f.total / grandTotal) * 100).toFixed(1)) : 0,
        completionRatePct: f.total > 0 ? Math.round((f.completed / f.total) * 100) : 0,
        avgBand: f.bandCount > 0 ? Number((f.bandSum / f.bandCount).toFixed(1)) : null
      }))
      .sort((a, b) => b.total - a.total || b.completed - a.completed);

    // Finalize 4-Skill Breakdown
    const skillTotal = Math.max(1, Object.values(skillStats).reduce((s, x) => s + x.count, 0));
    const skillBreakdown = Object.values(skillStats).map(sk => ({
      key: sk.key,
      label: sk.label,
      count: sk.count,
      sharePct: Number(((sk.count / skillTotal) * 100).toFixed(1)),
      avgBand: sk.bandCount > 0 ? Number((sk.bandSum / sk.bandCount).toFixed(1)) : null
    }));

    // Top 12 Individual Tests
    const topTests = Array.from(testPopMap.values())
      .sort((a, b) => b.total - a.total || b.completed - a.completed)
      .slice(0, 12)
      .map(t => ({
        title: t.title,
        categoryKey: t.categoryKey,
        categoryLabel: t.categoryLabel,
        track: t.track,
        total: t.total,
        completed: t.completed,
        completionRatePct: t.total > 0 ? Math.round((t.completed / t.total) * 100) : 0,
        avgBand: t.bandCount > 0 ? Number((t.bandSum / t.bandCount).toFixed(1)) : null
      }));

    // Top 12 Power Students
    const topStudents = Array.from(studentMap.values())
      .sort((a, b) => b.total - a.total || b.completed - a.completed)
      .slice(0, 12)
      .map(s => {
        const favCat = Object.entries(s.catCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "IELTS";
        return {
          email: s.email,
          total: s.total,
          completed: s.completed,
          avgBand: s.bandCount > 0 ? Number((s.bandSum / s.bandCount).toFixed(1)) : null,
          favoriteCategory: favCat,
          lastAt: s.lastAt
        };
      });

    // Period-over-Period Comparison Deltas
    const calcDeltaPct = (curr, prev) => {
      if (!prevStartDate) return null;
      if (prev === 0) return curr > 0 ? 100 : 0;
      return Math.round(((curr - prev) / prev) * 100);
    };
    const currAiMetric = Math.max(
      stats.aiEvaluations.writingRecords + stats.aiEvaluations.speakingRecords,
      stats.aiEvaluations.totalApiCalls
    );
    const comparisons = prevStartDate
      ? {
          label: prevLabel,
          totalTests: { prev: prevCounts.totalTests, deltaPct: calcDeltaPct(stats.totalTests, prevCounts.totalTests) },
          newSignups: { prev: prevCounts.newSignups, deltaPct: calcDeltaPct(stats.users.newSignups, prevCounts.newSignups) },
          fullMocks: { prev: prevCounts.fullMocks, deltaPct: calcDeltaPct(stats.fullMocks.total, prevCounts.fullMocks) },
          cambridge: { prev: prevCounts.cambridge, deltaPct: calcDeltaPct(stats.cambridge.total, prevCounts.cambridge) },
          recent: { prev: prevCounts.recent, deltaPct: calcDeltaPct(stats.recent.total, prevCounts.recent) },
          aiCalls: { prev: prevCounts.aiCalls, deltaPct: calcDeltaPct(currAiMetric, prevCounts.aiCalls) }
        }
      : null;

    // Executive Smart Insights (Most Used, Least Used, Peak Hour, Avg Band)
    const peakBucket = [...hourlyBuckets].sort((a, b) => b.count - a.count)[0];
    const mostPopular = featureRanking[0] || null;
    const leastPopularList = [...featureRanking].reverse().slice(0, 3);
    const highestDropoff = [...featureRanking]
      .filter(f => f.total >= 3 && f.inProgress > 0)
      .sort((a, b) => a.completionRatePct - b.completionRatePct)[0] || null;

    const insights = {
      mostPopular,
      leastPopular: leastPopularList,
      highestDropoff,
      peakHour: peakBucket && peakBucket.count > 0 ? `${peakBucket.label} (${peakBucket.count} tests)` : "No peak yet",
      overallCompletionRatePct: stats.totalTests > 0 ? Math.round((stats.completedTests / stats.totalTests) * 100) : 0,
      avgPlatformBand: totalBandCount > 0 ? Number((totalBandSum / totalBandCount).toFixed(1)) : null
    };

    return res.json({
      success: true,
      range,
      statusFilter,
      serverTimeBd: toBdDateKey(nowUtc),
      stats,
      comparisons,
      insights,
      featureRanking,
      skillBreakdown,
      hourlyDistribution: hourlyBuckets,
      bandDistribution: Object.values(bandDist),
      topTests,
      topStudents,
      dailySeries,
      feed
    });
  } catch (err) {
    console.error("Admin live analytics error:", err);
    return res.status(500).json({ success: false, error: "Failed to load live analytics" });
  }
});

// =========================================================================
// CHROME WEB PUSH & BREVO EMAIL BROADCAST (Dedicated, Safe from OTP Gmail)
// =========================================================================
const webpush = require("web-push");
const nodemailer = require("nodemailer");
const PushSubscription = require("../models/PushSubscription");
const PushLog = require("../models/PushLog");
const Course = require("../models/Course");
const CourseOrder = require("../models/CourseOrder");
const { sendCourseUnlockedEmail } = require("../services/otpMailService");
const PaymentSettings = require("../models/PaymentSettings");
const CourseVisit = require("../models/CourseVisit");
const { createR2PresignedUrl } = require("../utils/r2Presign");

function getBdDateKey(offsetDays = 0) {
  const bdMs = Date.now() + 6 * 60 * 60 * 1000 + offsetDays * 24 * 60 * 60 * 1000;
  return new Date(bdMs).toISOString().slice(0, 10);
}

// ============================================================
// PREPARATION COURSES CATALOG & ADMIN MANAGER
// ============================================================
let _coursesSeededCheck = false;
async function ensureCoursesSeeded() {
  if (_coursesSeededCheck) return;
  try {
    const existingCount = await Course.countDocuments({});
    if (existingCount === 0) {
      const seedPath = require("path").join(__dirname, "..", "data", "seedCourses.json");
      if (require("fs").existsSync(seedPath)) {
        const seedData = JSON.parse(require("fs").readFileSync(seedPath, "utf8"));
        if (Array.isArray(seedData) && seedData.length) {
          await Course.insertMany(seedData, { ordered: false });
          console.log(`Seeded ${seedData.length} preparation courses into MongoDB.`);
        }
      }
    }
    _coursesSeededCheck = true;
  } catch (err) {
    console.error("Course auto-seed warning:", err.message);
  }
}

router.get("/courses", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store, private");
    await ensureCoursesSeeded();
    const courses = await Course.find({ isActive: true })
      .sort({ featured: -1, sortOrder: 1, createdAt: -1 })
      .lean();

    // Determine which paid courses this session has unlocked (strictly server-side)
    // If a student account is signed in, enforce their real access unless ?adminPreview=1 is passed
    const uid = req.session && req.session.user && (req.session.user.id || req.session.user._id);
    const isAdminSession = Boolean(req.session && req.session.isAdmin && (req.query.adminPreview === "1" || !uid));
    let unlockedSet = new Set();
    let pendingSet = new Set();

    if (uid) {
      const [acc, pendingOrders] = await Promise.all([
        Account.findById(uid).select("purchasedCourses").lean(),
        CourseOrder.find({ accountId: uid, status: "pending" }).select("courseSlug").lean()
      ]);
      if (acc && Array.isArray(acc.purchasedCourses)) {
        unlockedSet = new Set(acc.purchasedCourses);
      }
      pendingOrders.forEach((o) => pendingSet.add(o.courseSlug));
    }

    const sanitized = courses.map((c) => {
      const isPaidTheater = c.type === "paid" && c.inTheater;
      const unlocked = !isPaidTheater || isAdminSession || unlockedSet.has(c.slug);
      const pendingOrder = pendingSet.has(c.slug);

      if (isPaidTheater && !unlocked) {
        const rawLessons = Array.isArray(c.lessons) ? c.lessons : [];
        return {
          ...c,
          url: "",
          ytEmbed: "",
          unlocked: false,
          pendingOrder,
          lessons: rawLessons.map((l, idx) => {
            if (idx === 0) {
              // Lesson 1 is a free preview (still never expose raw r2Key)
              return {
                id: l.id,
                title: l.title,
                moduleTitle: l.moduleTitle || "",
                skill: l.skill,
                lang: l.lang,
                duration: `Lecture ${idx + 1}`,
                instructor: l.instructor || c.instructor || "",
                summary: l.summary || c.desc || "",
                tips: Array.isArray(l.tips) ? l.tips : [],
                practiceUrl: l.practiceUrl || "/mocks",
                practiceLabel: l.practiceLabel || "Practice Now →",
                ytUrl: l.ytUrl || "",
                hasR2: Boolean(l.r2Key),
                materials: (Array.isArray(l.materials) ? l.materials : []).map(m => ({
                  title: m.title || "Study Material",
                  hasFile: Boolean(m.r2Key || m.url),
                  url: m.url || ""
                })),
                preview: true,
                locked: false
              };
            }
            return {
              id: l.id,
              title: l.title,
              moduleTitle: l.moduleTitle || "",
              skill: l.skill,
              lang: l.lang,
              duration: `Lecture ${idx + 1}`,
              materialsCount: Array.isArray(l.materials) ? l.materials.length : 0,
              locked: true
            };
          })
        };
      }
      return {
        ...c,
        unlocked: true,
        pendingOrder,
        lessons: (Array.isArray(c.lessons) ? c.lessons : []).map((l) => {
          const { r2Key, ...safeLesson } = l;
          return {
            ...safeLesson,
            moduleTitle: l.moduleTitle || "",
            hasR2: Boolean(r2Key),
            materials: (Array.isArray(l.materials) ? l.materials : []).map(m => ({
              title: m.title || "Study Material",
              hasFile: Boolean(m.r2Key || m.url),
              url: m.url || ""
            }))
          };
        })
      };
    });

    return res.json({
      success: true,
      courses: sanitized,
      loggedIn: Boolean(uid),
      userEmail: (req.session && req.session.user && req.session.user.email) ? String(req.session.user.email) : ""
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
// DIRECT ADMIN R2 VIDEO / THUMBNAIL UPLOAD & SIGNED STREAMING
// ============================================================
router.post("/admin/r2/presign-upload", requireAdminAuth, async (req, res) => {
  try {
    const rawName = String(req.body?.filename || "file.mp4").replace(/[^a-zA-Z0-9._-]/g, "_");
    const kind = String(req.body?.kind || "video").toLowerCase(); // "video" | "thumb"
    const courseFolder = String(req.body?.folder || "general")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-")
      .replace(/^-|-$/g, "") || "general";

    const isThumb = kind === "thumb";
    const isMaterial = kind === "material";
    const bucket = isThumb
      ? process.env.R2_BUCKET
      : (process.env.R2_PRIVATE_BUCKET || process.env.R2_BUCKET);
    if (!bucket) {
      return res.status(500).json({ success: false, message: "R2_BUCKET not configured in .env" });
    }

    const prefix = isThumb
      ? `course-thumbs/${courseFolder}`
      : (isMaterial ? `course-materials/${courseFolder}` : `courses/${courseFolder}`);
    const randHex = require("crypto").randomBytes(6).toString("hex");
    const r2Key = `${prefix}/${Date.now()}-${randHex}-${rawName}`;
    const uploadUrl = createR2PresignedUrl({
      method: "PUT",
      bucket,
      key: r2Key,
      expiresSeconds: 1800 // 30 minutes for large video uploads
    });

    const publicBase = (process.env.R2_PUBLIC_URL || "").replace(/\/+$/, "");
    const publicUrl = isThumb && publicBase ? `${publicBase}/${r2Key}` : "";

    return res.json({
      success: true,
      uploadUrl,
      r2Key,
      publicUrl,
      bucket
    });
  } catch (err) {
    console.error("R2 presign upload error:", err);
    return res.status(500).json({ success: false, message: err.message || "Could not prepare upload URL." });
  }
});

router.get("/courses/:slug/lessons/:lessonId/stream-url", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store, private");
    const slug = String(req.params.slug || "").trim();
    const lessonId = String(req.params.lessonId || "").trim();
    const course = await Course.findOne({ slug, isActive: true }).lean();
    if (!course) return res.status(404).json({ success: false, message: "Course not found." });

    const lessonsArr = Array.isArray(course.lessons) ? course.lessons : [];
    const lessonIdx = lessonsArr.findIndex((l) => l.id === lessonId);
    const lesson = lessonIdx >= 0 ? lessonsArr[lessonIdx] : null;
    if (!lesson || !lesson.r2Key) {
      return res.status(404).json({ success: false, message: "Video not found." });
    }

    const isFirstPreview = lessonIdx === 0;
    const sessUser = req.session && req.session.user;
    const uid = sessUser && (sessUser.id || sessUser._id);
    const isAdminSession = Boolean(req.session && req.session.isAdmin && (req.query.adminPreview === "1" || !uid));
    let watermarkEmail = isAdminSession ? "ADMIN PREVIEW" : (sessUser && sessUser.email) || (isFirstPreview ? "FREE PREVIEW" : "");
    let isPreview = false;

    if (course.type === "paid" && !isAdminSession) {
      let hasAccess = false;
      if (uid) {
        const acc = await Account.findById(uid).select("email purchasedCourses").lean();
        if (acc) {
          watermarkEmail = acc.email || watermarkEmail;
          if (Array.isArray(acc.purchasedCourses) && acc.purchasedCourses.includes(course.slug)) {
            hasAccess = true;
          }
        }
      }
      if (!hasAccess) {
        if (isFirstPreview) {
          isPreview = true;
        } else {
          return res.status(uid ? 403 : 401).json({
            success: false,
            message: uid ? "Course is locked. Please unlock it first." : "Please sign in and unlock this course to watch."
          });
        }
      }
    }

    const streamUrl = createR2PresignedUrl({
      method: "GET",
      bucket: process.env.R2_PRIVATE_BUCKET || process.env.R2_BUCKET,
      key: lesson.r2Key,
      expiresSeconds: isPreview ? 180 : 600
    });

    return res.json({
      success: true,
      streamUrl,
      watermarkEmail,
      isPreview,
      previewSeconds: isPreview ? 60 : 0,
      expiresIn: isPreview ? 180 : 600
    });
  } catch (err) {
    console.error("R2 stream sign error:", err);
    return res.status(500).json({ success: false, message: "Could not generate secure video stream." });
  }
});

router.get("/courses/:slug/lessons/:lessonId/material/:matIdx", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store, private");
    const slug = String(req.params.slug || "").trim();
    const lessonId = String(req.params.lessonId || "").trim();
    const matIdx = Number(req.params.matIdx);
    const course = await Course.findOne({ slug, isActive: true }).lean();
    if (!course) return res.status(404).json({ success: false, message: "Course not found." });

    const lessonsArr = Array.isArray(course.lessons) ? course.lessons : [];
    const lessonIdx = lessonsArr.findIndex((l) => l.id === lessonId);
    const lesson = lessonIdx >= 0 ? lessonsArr[lessonIdx] : null;
    const mat = lesson && Array.isArray(lesson.materials) ? lesson.materials[matIdx] : null;
    if (!mat) return res.status(404).json({ success: false, message: "Material not found." });

    const sessUser = req.session && req.session.user;
    const uid = sessUser && (sessUser.id || sessUser._id);
    const isAdminSession = Boolean(req.session && req.session.isAdmin && (req.query.adminPreview === "1" || !uid));
    if (course.type === "paid" && !isAdminSession && lessonIdx !== 0) {
      let hasAccess = false;
      if (uid) {
        const acc = await Account.findById(uid).select("purchasedCourses").lean();
        if (acc && Array.isArray(acc.purchasedCourses) && acc.purchasedCourses.includes(course.slug)) {
          hasAccess = true;
        }
      }
      if (!hasAccess) {
        return res.status(uid ? 403 : 401).json({
          success: false,
          message: uid ? "Course is locked. Please unlock it first." : "Please sign in and unlock this course to download materials."
        });
      }
    }

    if (mat.r2Key) {
      const downloadUrl = createR2PresignedUrl({
        method: "GET",
        bucket: process.env.R2_PRIVATE_BUCKET || process.env.R2_BUCKET,
        key: mat.r2Key,
        expiresSeconds: 600
      });
      return res.json({ success: true, downloadUrl, title: mat.title || "Study Material" });
    }
    if (mat.url) {
      return res.json({ success: true, downloadUrl: mat.url, title: mat.title || "Study Material" });
    }
    return res.status(404).json({ success: false, message: "File URL not available." });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Could not open material." });
  }
});

// ============================================================
// MANUAL bKash / Nagad COURSE PAYMENT & ADMIN APPROVAL
// ============================================================
async function getOrCreatePaymentSettings() {
  let s = await PaymentSettings.findOne({ key: "default" }).lean();
  if (!s) {
    const created = await PaymentSettings.create({ key: "default" });
    s = created.toObject();
  }
  return s;
}

router.get("/payment-info", async (req, res) => {
  try {
    const s = await getOrCreatePaymentSettings();
    const detected = await resolveVisitorCountry(req);
    return res.json({
      success: true,
      country: detected === "OTHER" ? "" : detected,
      bkashNumber: s.bkashNumber || "",
      bkashQrUrl: s.bkashQrUrl || "",
      nagadNumber: s.nagadNumber || "",
      nagadQrUrl: s.nagadQrUrl || "",
      enableBkash: s.enableBkash !== false,
      enableNagad: Boolean(s.enableNagad),
      enableCard: s.enableCard !== false,
      instructions: s.instructions || "",
      globalPayUrl: s.globalPayUrl || ""
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/course-orders", async (req, res) => {
  try {
    const sessUser = req.session && req.session.user;
    const uid = sessUser && (sessUser.id || sessUser._id);
    if (!uid) {
      return res.status(401).json({ success: false, code: "AUTH_REQUIRED", message: "Please sign in first to purchase and unlock a course." });
    }

    const account = await Account.findById(uid).select("name email purchasedCourses").lean();
    if (!account) {
      return res.status(401).json({ success: false, code: "AUTH_REQUIRED", message: "Account not found. Please sign in again." });
    }

    const courseSlug = String(req.body?.courseSlug || "").trim();
    const method = String(req.body?.method || "").trim().toLowerCase();
    const senderPhone = String(req.body?.senderPhone || "").replace(/[^0-9+]/g, "").trim();
    const trxId = String(req.body?.trxId || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");

    if (!courseSlug) return res.status(400).json({ success: false, message: "Invalid course selected." });
    if (method !== "bkash" && method !== "nagad") {
      return res.status(400).json({ success: false, message: "Only bKash and Nagad payments are supported right now." });
    }
    if (!/^(?:\+?880|0)?1[3-9]\d{8}$/.test(senderPhone)) {
      return res.status(400).json({ success: false, message: "Please enter a valid 11-digit bKash/Nagad phone number (e.g. 01XXXXXXXXX)." });
    }
    if (trxId.length < 6 || trxId.length > 30) {
      return res.status(400).json({ success: false, message: "Please enter a valid Transaction ID (TrxID)." });
    }

    const course = await Course.findOne({ slug: courseSlug, isActive: true }).lean();
    if (!course) return res.status(404).json({ success: false, message: "Course not found." });

    if (Array.isArray(account.purchasedCourses) && account.purchasedCourses.includes(courseSlug)) {
      return res.status(400).json({ success: false, message: "You already have access to this course!" });
    }

    const existingPending = await CourseOrder.findOne({ accountId: uid, courseSlug, status: "pending" }).lean();
    if (existingPending) {
      return res.status(409).json({
        success: false,
        message: "You already have a pending payment for this course. Please allow up to 5 minutes for verification."
      });
    }

    const dupTrx = await CourseOrder.findOne({ trxId }).lean();
    if (dupTrx) {
      return res.status(409).json({
        success: false,
        message: "This Transaction ID (TrxID) has already been submitted. Please check your TrxID and try again."
      });
    }

    const order = await CourseOrder.create({
      accountId: account._id,
      userEmail: account.email,
      userName: account.name || "",
      courseSlug: course.slug,
      courseTitle: course.title,
      amountLabel: course.priceLabel || "",
      method,
      senderPhone,
      trxId,
      status: "pending"
    });

    // Fire-and-forget instant phone notifications (Telegram Bot + Email Alert)
    (async () => {
      const textMsg = [
        "🔔 NEW COURSE PAYMENT (IELTS Mockpoint)",
        `Student: ${account.email}`,
        `Course: ${course.title}`,
        `Amount: ${course.priceLabel || "Paid"}`,
        `Method: ${method.toUpperCase()}`,
        `Phone: ${senderPhone}`,
        `TrxID: ${trxId}`,
        "Approve: https://ieltsmockpoint.com/admin#payments"
      ].join("\n");

      // 1. Instant Telegram alert to Admin phone (if configured in .env)
      const tgToken = process.env.TELEGRAM_BOT_TOKEN;
      const tgChat = process.env.TELEGRAM_CHAT_ID;
      if (tgToken && tgChat) {
        try {
          await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: tgChat, text: textMsg })
          });
        } catch (tgErr) {
          console.error("Telegram payment alert failed:", tgErr.message);
        }
      }

      // 2. Instant Email alert to Admin Gmail via Resend/SMTP (uses existing EMAIL_* config)
      const alertTo = process.env.ADMIN_ALERT_EMAIL || process.env.BROADCAST_FROM_EMAIL;
      if (alertTo && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        try {
          const mailTx = nodemailer.createTransport({
            host: process.env.EMAIL_HOST || "smtp.gmail.com",
            port: Number(process.env.EMAIL_PORT || 465),
            secure: String(process.env.EMAIL_PORT || 465) === "465",
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
          });
          await mailTx.sendMail({
            from: `"IELTS Mockpoint" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
            to: alertTo,
            subject: `[Payment] ${method.toUpperCase()} ${trxId} — ${course.title}`,
            text: textMsg
          });
        } catch (mailErr) {
          console.error("Email payment alert failed:", mailErr.message);
        }
      }
    })();

    return res.json({
      success: true,
      orderId: order._id,
      message: "Payment submitted! Your course will be verified and unlocked within 5 minutes."
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ success: false, message: "This Transaction ID (TrxID) has already been used." });
    }
    console.error("Course order submit error:", err);
    return res.status(500).json({ success: false, message: "Could not submit payment. Please try again." });
  }
});

router.get("/admin/payment-settings", requireAdminAuth, async (req, res) => {
  try {
    const settings = await getOrCreatePaymentSettings();
    return res.json({ success: true, settings });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/admin/payment-settings", requireAdminAuth, async (req, res) => {
  try {
    const b = req.body || {};
    const update = {
      bkashNumber: String(b.bkashNumber || "").trim(),
      bkashQrUrl: String(b.bkashQrUrl || "").trim(),
      nagadNumber: String(b.nagadNumber || "").trim(),
      nagadQrUrl: String(b.nagadQrUrl || "").trim(),
      enableBkash: b.enableBkash !== false,
      enableNagad: Boolean(b.enableNagad),
      enableCard: b.enableCard !== false,
      instructions: String(b.instructions || "").trim(),
      globalPayUrl: String(b.globalPayUrl || "").trim()
    };
    const settings = await PaymentSettings.findOneAndUpdate(
      { key: "default" },
      { $set: update },
      { new: true, upsert: true }
    ).lean();
    return res.json({ success: true, settings });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/admin/course-orders", requireAdminAuth, async (req, res) => {
  try {
    const status = String(req.query.status || "all").toLowerCase();
    const q = String(req.query.q || "").trim();
    const filter = {};
    if (["pending", "approved", "rejected", "revoked"].includes(status)) {
      filter.status = status;
    }
    if (q) {
      const safeQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rx = new RegExp(safeQ, "i");
      filter.$or = [
        { userEmail: rx },
        { userName: rx },
        { courseTitle: rx },
        { courseSlug: rx },
        { senderPhone: rx },
        { trxId: rx }
      ];
    }
    const [orders, pendingCount, approvedCount, revokedCount] = await Promise.all([
      CourseOrder.find(filter).sort({ createdAt: -1 }).limit(200).lean(),
      CourseOrder.countDocuments({ status: "pending" }),
      CourseOrder.countDocuments({ status: "approved" }),
      CourseOrder.countDocuments({ status: "revoked" })
    ]);
    return res.json({ success: true, orders, pendingCount, approvedCount, revokedCount });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/admin/course-orders/:id/approve", requireAdminAuth, async (req, res) => {
  try {
    const order = await CourseOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    if (order.status === "approved") {
      return res.json({ success: true, message: "Order already approved." });
    }
    order.status = "approved";
    order.reviewedAt = new Date();
    order.adminNote = String(req.body?.note || "Approved by admin").trim();
    await order.save();

    await Account.updateOne(
      { _id: order.accountId },
      { $addToSet: { purchasedCourses: order.courseSlug } }
    );

    sendCourseUnlockedEmail(
      order.userEmail,
      order.userName,
      order.courseTitle || order.courseSlug,
      order.courseSlug
    ).catch((err) => console.error("Course unlock email failed:", err.message));

    return res.json({ success: true, message: `Course unlocked for ${order.userEmail}` });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/admin/course-orders/:id/reject", requireAdminAuth, async (req, res) => {
  try {
    const order = await CourseOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    order.status = "rejected";
    order.reviewedAt = new Date();
    order.adminNote = String(req.body?.note || "TrxID could not be verified").trim();
    await order.save();
    return res.json({ success: true, message: "Order marked as rejected." });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/admin/course-orders/:id/revoke", requireAdminAuth, async (req, res) => {
  try {
    const order = await CourseOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    order.status = "revoked";
    order.reviewedAt = new Date();
    order.adminNote = String(req.body?.note || "Access revoked by admin").trim();
    await order.save();

    await Account.updateOne(
      { _id: order.accountId },
      { $pull: { purchasedCourses: order.courseSlug } }
    );

    return res.json({ success: true, message: `Course access revoked for ${order.userEmail}` });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/admin/courses/manual-unlock", requireAdminAuth, async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const courseSlug = String(req.body?.courseSlug || "").trim();
    if (!email || !courseSlug) {
      return res.status(400).json({ success: false, message: "Student email and course slug are required." });
    }
    const acc = await Account.findOne({ email });
    if (!acc) return res.status(404).json({ success: false, message: `No registered account found for ${email}` });

    await Account.updateOne(
      { _id: acc._id },
      { $addToSet: { purchasedCourses: courseSlug } }
    );

    const courseDoc = await Course.findOne({ slug: courseSlug }).select("title").lean().catch(() => null);
    const resolvedTitle = (courseDoc && courseDoc.title) ? courseDoc.title : courseSlug;

    // Log a manual audit record
    try {
      await CourseOrder.create({
        accountId: acc._id,
        userEmail: acc.email,
        userName: acc.name || "",
        courseSlug,
        courseTitle: resolvedTitle,
        amountLabel: "Manual",
        method: "manual",
        senderPhone: "Admin",
        trxId: `MANUAL-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        status: "approved",
        adminNote: "Manually unlocked by Admin",
        reviewedAt: new Date()
      });
    } catch (_) {}

    sendCourseUnlockedEmail(acc.email, acc.name, resolvedTitle, courseSlug)
      .catch((err) => console.error("Manual unlock email failed:", err.message));

    return res.json({ success: true, message: `Unlocked "${courseSlug}" for ${email}` });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
// GUMROAD PING / WEBHOOK AUTO-UNLOCK (INTERNATIONAL CARD/PAYPAL)
// ============================================================
router.post("/webhooks/gumroad", async (req, res) => {
  try {
    const body = req.body || {};
    const expectedSecret = String(process.env.GUMROAD_WEBHOOK_SECRET || "").trim();
    const expectedSeller = String(process.env.GUMROAD_SELLER_ID || "").trim();
    if (!expectedSecret && !expectedSeller) {
      return res.status(503).json({ success: false, message: "Gumroad webhook not configured on server." });
    }
    if (expectedSecret) {
      const gotSecret = String(req.query.secret || req.headers["x-gumroad-secret"] || "").trim();
      if (gotSecret !== expectedSecret) {
        return res.status(403).json({ success: false, message: "Invalid webhook secret." });
      }
    }
    if (expectedSeller && String(body.seller_id || "").trim() !== expectedSeller) {
      return res.status(403).json({ success: false, message: "Seller ID mismatch." });
    }

    const email = String(body.email || "").trim().toLowerCase();
    const saleId = String(body.sale_id || body.order_number || "").trim();
    const buyerName = String(body.full_name || body.purchaser_name || "").trim();
    const permalink = String(body.product_permalink || body.short_product_id || "").trim();
    const productName = String(body.product_name || "").trim();
    const courseParam = String((body.url_params && body.url_params.course) || "").trim();
    const isRevoke = String(body.refunded || "").toLowerCase() === "true" || String(body.disputed || "").toLowerCase() === "true";

    if (!email || !saleId) {
      return res.status(400).json({ success: false, message: "Missing email or sale_id." });
    }

    // Match course by explicit slug param, globalPayUrl containing permalink, or title
    let course = null;
    if (courseParam) {
      course = await Course.findOne({ slug: courseParam }).lean();
    }
    if (!course && permalink) {
      const escaped = permalink.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      course = await Course.findOne({ globalPayUrl: { $regex: escaped, $options: "i" } }).lean();
    }
    if (!course && productName) {
      const escapedTitle = productName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      course = await Course.findOne({ title: { $regex: `^${escapedTitle}$`, $options: "i" } }).lean();
    }
    if (!course) {
      console.warn("[Gumroad Webhook] Could not match course:", { permalink, productName, courseParam });
      return res.status(200).json({ success: false, message: "Course not matched" });
    }

    const acc = await Account.findOne({ email });
    if (!acc) {
      console.warn("[Gumroad Webhook] Account not found for buyer email:", email);
      return res.status(200).json({ success: false, message: "Account not found for email" });
    }

    const trxId = `GUMROAD-${saleId}`.toUpperCase();
    if (isRevoke) {
      await Account.updateOne({ _id: acc._id }, { $pull: { purchasedCourses: course.slug } });
      await CourseOrder.updateOne(
        { trxId },
        { $set: { status: "revoked", reviewedAt: new Date(), adminNote: "Gumroad refund/dispute" } }
      );
      return res.json({ success: true, revoked: true });
    }

    const existing = await CourseOrder.findOne({ trxId }).lean();
    if (existing) {
      return res.json({ success: true, duplicate: true });
    }

    await Account.updateOne({ _id: acc._id }, { $addToSet: { purchasedCourses: course.slug } });

    const priceCents = Number(body.price || 0);
    const amountLabel = priceCents > 0 ? `$${(priceCents / 100).toFixed(2)}` : (course.priceLabel || "$5.00");

    await CourseOrder.create({
      accountId: acc._id,
      userEmail: acc.email,
      userName: acc.name || buyerName,
      courseSlug: course.slug,
      courseTitle: course.title,
      amountLabel,
      method: "gumroad",
      senderPhone: "Gumroad",
      trxId,
      status: "approved",
      adminNote: "Auto-unlocked via Gumroad Ping",
      reviewedAt: new Date()
    });

    sendCourseUnlockedEmail(acc.email, acc.name || buyerName, course.title, course.slug)
      .catch((err) => console.error("Gumroad unlock email failed:", err.message));

    const tgToken = process.env.TELEGRAM_BOT_TOKEN;
    const tgChat = process.env.TELEGRAM_CHAT_ID;
    if (tgToken && tgChat) {
      const text = `💳 *Gumroad Auto-Unlocked!*\n• Course: ${course.title}\n• Student: ${acc.email}\n• Amount: ${amountLabel}\n• Sale ID: ${saleId}`;
      fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: tgChat, text, parse_mode: "Markdown" })
      }).catch(() => {});
    }

    return res.json({ success: true, unlocked: course.slug, email: acc.email });
  } catch (err) {
    console.error("[Gumroad Webhook] Error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

const _ipCountryCache = new Map();
async function resolveVisitorCountry(req) {
  const cf = String(req.headers["cf-ipcountry"] || "").trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(cf) && cf !== "XX" && cf !== "T1") return cf;

  const rawIp = String(
    req.headers["cf-connecting-ip"] ||
    req.headers["x-real-ip"] ||
    (req.headers["x-forwarded-for"] || "").split(",")[0] ||
    req.ip || ""
  ).trim().replace(/^::ffff:/, "");

  if (rawIp && rawIp !== "127.0.0.1" && rawIp !== "::1" && !rawIp.startsWith("10.") && !rawIp.startsWith("192.168.")) {
    const cached = _ipCountryCache.get(rawIp);
    if (cached && Date.now() - cached.ts < 86400000) return cached.code;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1200);
      const r = await fetch(`http://ip-api.com/json/${encodeURIComponent(rawIp)}?fields=countryCode`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (r.ok) {
        const d = await r.json();
        const cc = String(d?.countryCode || "").trim().toUpperCase();
        if (/^[A-Z]{2}$/.test(cc)) {
          if (_ipCountryCache.size > 5000) _ipCountryCache.clear();
          _ipCountryCache.set(rawIp, { code: cc, ts: Date.now() });
          return cc;
        }
      }
    } catch (_) {}
  }

  const tz = String(req.body?.tz || "").toLowerCase();
  if (tz === "asia/dhaka") return "BD";
  return "OTHER";
}

router.post("/courses/track", async (req, res) => {
  try {
    const ev = String(req.body?.event || "").trim().toLowerCase();
    const fieldMap = {
      view: "pageViews",
      click: "courseClicks",
      preview: "previewPlays",
      checkout: "checkoutOpens"
    };
    const field = fieldMap[ev];
    if (!field) return res.status(400).json({ success: false });
    const country = await resolveVisitorCountry(req);
    const dateKey = getBdDateKey(0);
    await CourseVisit.updateOne(
      { dateKey },
      {
        $inc: {
          [field]: 1,
          [`countries.${country}.${field}`]: 1
        }
      },
      { upsert: true }
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false });
  }
});

router.get("/admin/course-analytics", requireAdminAuth, async (req, res) => {
  try {
    const range = String(req.query.range || "7d").toLowerCase();
    const todayKey = getBdDateKey(0);
    const yesterdayKey = getBdDateKey(-1);
    const last7dKey = getBdDateKey(-6);
    const last30dKey = getBdDateKey(-29);

    const allDays = await CourseVisit.find({}).sort({ dateKey: -1 }).lean();
    const sumRows = (rows) => rows.reduce(
      (acc, r) => ({
        pageViews: acc.pageViews + (Number(r.pageViews) || 0),
        courseClicks: acc.courseClicks + (Number(r.courseClicks) || 0),
        previewPlays: acc.previewPlays + (Number(r.previewPlays) || 0),
        checkoutOpens: acc.checkoutOpens + (Number(r.checkoutOpens) || 0)
      }),
      { pageViews: 0, courseClicks: 0, previewPlays: 0, checkoutOpens: 0 }
    );

    const todayRow = allDays.find((d) => d.dateKey === todayKey);
    const yesterdayRow = allDays.find((d) => d.dateKey === yesterdayKey);
    const last7dRows = allDays.filter((d) => d.dateKey >= last7dKey);

    let filteredRows = allDays;
    if (range === "today") filteredRows = todayRow ? [todayRow] : [];
    else if (range === "yesterday") filteredRows = yesterdayRow ? [yesterdayRow] : [];
    else if (range === "7d") filteredRows = last7dRows;
    else if (range === "30d") filteredRows = allDays.filter((d) => d.dateKey >= last30dKey);

    const [ordersCount, approvedOrders] = await Promise.all([
      CourseOrder.countDocuments({}),
      CourseOrder.countDocuments({ status: "approved" })
    ]);

    const countryTotals = {};
    for (const r of filteredRows) {
      const cmap = r && r.countries && typeof r.countries === "object" ? r.countries : {};
      for (const [code, stats] of Object.entries(cmap)) {
        if (!stats || typeof stats !== "object") continue;
        if (!countryTotals[code]) {
          countryTotals[code] = { code, pageViews: 0, courseClicks: 0, previewPlays: 0, checkoutOpens: 0 };
        }
        countryTotals[code].pageViews += Number(stats.pageViews) || 0;
        countryTotals[code].courseClicks += Number(stats.courseClicks) || 0;
        countryTotals[code].previewPlays += Number(stats.previewPlays) || 0;
        countryTotals[code].checkoutOpens += Number(stats.checkoutOpens) || 0;
      }
    }
    const countries = Object.values(countryTotals).sort(
      (a, b) => (b.pageViews - a.pageViews) || (b.checkoutOpens - a.checkoutOpens)
    );

    return res.json({
      success: true,
      range,
      todayViews: todayRow ? (todayRow.pageViews || 0) : 0,
      yesterdayViews: yesterdayRow ? (yesterdayRow.pageViews || 0) : 0,
      last7dViews: sumRows(last7dRows).pageViews,
      totalViews: sumRows(allDays).pageViews,
      summary: sumRows(filteredRows),
      countries,
      ordersCount,
      approvedOrders,
      days: filteredRows.slice(0, 14)
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/courses/:slug/click", async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim();
    if (!slug) return res.status(400).json({ success: false });
    const country = await resolveVisitorCountry(req);
    const dateKey = getBdDateKey(0);
    await Promise.all([
      Course.updateOne({ slug }, { $inc: { clicks: 1 } }),
      CourseVisit.updateOne(
        { dateKey },
        { $inc: { courseClicks: 1, [`countries.${country}.courseClicks`]: 1 } },
        { upsert: true }
      )
    ]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false });
  }
});

router.get("/admin/courses", requireAdminAuth, async (req, res) => {
  try {
    await ensureCoursesSeeded();
    const courses = await Course.find({})
      .sort({ featured: -1, sortOrder: 1, createdAt: -1 })
      .lean();
    return res.json({ success: true, courses });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/admin/courses", requireAdminAuth, async (req, res) => {
  try {
    const b = req.body || {};
    const title = String(b.title || "").trim();
    if (!title) return res.status(400).json({ success: false, message: "Course title is required." });

    const baseSlug = String(b.slug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || ("course-" + Date.now());
    const exists = await Course.findOne({ slug: baseSlug }).lean();
    const slug = exists ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const rawLessons = Array.isArray(b.lessons) ? b.lessons : [];
    const doc = await Course.create({
      slug,
      title,
      instructor: String(b.instructor || "IELTS Mockpoint").trim(),
      desc: String(b.desc || "").trim(),
      skill: String(b.skill || "Full Course").trim(),
      lang: String(b.lang || "English").trim(),
      level: String(b.level || "All Levels").trim(),
      type: b.type === "paid" ? "paid" : "free",
      badge: String(b.badge || (b.type === "paid" ? "BEST VALUE" : "FREE")).trim(),
      grad: String(b.grad || "g-navy").trim(),
      priceLabel: String(b.priceLabel || (b.type === "paid" ? "Low Cost" : "Free")).trim(),
      priceSub: String(b.priceSub || "").trim(),
      url: String(b.url || "").trim(),
      globalPayUrl: String(b.globalPayUrl || "").trim(),
      thumbnail: String(b.thumbnail || "").trim(),
      ytEmbed: String(b.ytEmbed || "").trim(),
      lessonCountLabel: String(b.lessonCountLabel || (rawLessons.length ? `${rawLessons.length} Video Lessons` : "")).trim(),
      featured: Boolean(b.featured),
      inTheater: Boolean(b.inTheater && rawLessons.length > 0),
      isActive: b.isActive !== false,
      sortOrder: Number.isFinite(Number(b.sortOrder)) ? Number(b.sortOrder) : 100,
      lessons: rawLessons
    });
    return res.json({ success: true, course: doc });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/admin/courses/:id", requireAdminAuth, async (req, res) => {
  try {
    const b = req.body || {};
    const update = {};
    const strFields = ["title", "instructor", "desc", "skill", "lang", "level", "badge", "grad", "priceLabel", "priceSub", "url", "globalPayUrl", "thumbnail", "ytEmbed", "lessonCountLabel"];
    for (const f of strFields) {
      if (b[f] !== undefined) update[f] = String(b[f] || "").trim();
    }
    if (b.type !== undefined) update.type = b.type === "paid" ? "paid" : "free";
    if (b.featured !== undefined) update.featured = Boolean(b.featured);
    if (b.isActive !== undefined) update.isActive = Boolean(b.isActive);
    if (b.inTheater !== undefined) update.inTheater = Boolean(b.inTheater);
    if (b.sortOrder !== undefined && Number.isFinite(Number(b.sortOrder))) update.sortOrder = Number(b.sortOrder);
    if (Array.isArray(b.lessons)) update.lessons = b.lessons;

    const updated = await Course.findByIdAndUpdate(req.params.id, { $set: update }, { new: true }).lean();
    if (!updated) return res.status(404).json({ success: false, message: "Course not found." });
    return res.json({ success: true, course: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.delete("/admin/courses/:id", requireAdminAuth, async (req, res) => {
  try {
    const deleted = await Course.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Course not found." });
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 1-Click YouTube Playlist Auto-Importer (No API key required)
router.post("/admin/courses/import-youtube-playlist", requireAdminAuth, async (req, res) => {
  try {
    const rawUrl = String(req.body?.url || "").trim();
    const skill = String(req.body?.skill || "Full Course").trim();
    const lang = String(req.body?.lang || "English").trim();
    const reverse = Boolean(req.body?.reverse);

    const plMatch = rawUrl.match(/[?&]list=([a-zA-Z0-9_-]{10,})/);
    const vidMatch = rawUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);

    if (!plMatch && !vidMatch) {
      return res.status(400).json({ success: false, message: "Please paste a valid YouTube playlist or video URL." });
    }

    let ids = [];
    let playlistTitle = "";

    if (plMatch) {
      const plId = plMatch[1];
      const pageRes = await fetch(`https://www.youtube.com/playlist?list=${encodeURIComponent(plId)}`, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9"
        }
      });
      const html = await pageRes.text();
      const titleMatch = html.match(/<title>(.*?)<\/title>/i);
      if (titleMatch) playlistTitle = titleMatch[1].replace(/\s*-\s*YouTube\s*$/i, "").trim();
      const m = html.match(/var ytInitialData = (\{.*?\});<\/script>/s);
      if (m) {
        ids = [...new Set([...m[1].matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)].map((x) => x[1]))];
      }
      if (!ids.length) {
        return res.status(400).json({ success: false, message: "Could not read videos from this playlist. Make sure it is Public or Unlisted." });
      }
    } else if (vidMatch) {
      ids = [vidMatch[1]];
    }

    if (reverse) ids = ids.reverse();

    const practiceMap = {
      Listening: { url: "/cambridge-listening", label: "Practice Listening →" },
      Reading: { url: "/cambridge-reading", label: "Practice Reading →" },
      Writing: { url: "/cambridge-writing", label: "Practice Writing →" },
      Speaking: { url: "/speaking", label: "Try AI Speaking Test →" }
    };

    const prefix = "imp-" + Date.now().toString(36) + "-";
    const lessons = [];
    let detectedAuthor = "";

    // Fetch titles in small batches so we stay fast & gentle
    for (let i = 0; i < ids.length; i += 8) {
      const batch = ids.slice(i, i + 8);
      const batchRes = await Promise.all(
        batch.map(async (id, bIdx) => {
          const idx = i + bIdx;
          let title = `Lesson ${idx + 1}`;
          let author = "";
          try {
            const oRes = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`);
            if (oRes.ok) {
              const o = await oRes.json();
              title = String(o.title || title).trim();
              author = String(o.author_name || "").trim();
              if (!detectedAuthor && author) detectedAuthor = author;
            }
          } catch (e) {}

          const tl = title.toLowerCase();
          let lessonSkill = skill;
          if (skill === "Full Course") {
            if (tl.includes("listening")) lessonSkill = "Listening";
            else if (tl.includes("reading")) lessonSkill = "Reading";
            else if (tl.includes("writing") || tl.includes("essay")) lessonSkill = "Writing";
            else if (tl.includes("speaking") || tl.includes("cue card")) lessonSkill = "Speaking";
          }
          const pm = practiceMap[lessonSkill] || { url: "/mocks", label: "Take Full Mock Test →" };

          return {
            id: `${prefix}${idx + 1}`,
            title,
            skill: lessonSkill,
            lang,
            duration: `Lesson ${idx + 1}`,
            instructor: author || "YouTube",
            summary: `Lesson ${idx + 1} — watch directly inside IELTS Mockpoint and practice right away.`,
            tips: ["Pause to take quick notes.", "Mark complete when finished to track progress."],
            practiceUrl: pm.url,
            practiceLabel: pm.label,
            ytUrl: `https://www.youtube.com/watch?v=${id}`
          };
        })
      );
      lessons.push(...batchRes);
    }

    const firstThumb = ids.length ? `https://i.ytimg.com/vi/${ids[0]}/hqdefault.jpg` : "";
    return res.json({
      success: true,
      count: lessons.length,
      playlistTitle,
      author: detectedAuthor,
      thumbnail: firstThumb,
      lessons
    });
  } catch (err) {
    console.error("YouTube playlist import error:", err);
    return res.status(500).json({ success: false, message: err.message || "Import failed." });
  }
});

if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:ieltsmockpoint@gmail.com",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

router.get("/push/vapid-public-key", (req, res) => {
  return res.json({
    success: true,
    publicKey: process.env.VAPID_PUBLIC_KEY || ""
  });
});

router.post("/push/subscribe", async (req, res) => {
  try {
    const sub = req.body && req.body.subscription ? req.body.subscription : req.body;
    if (!sub || !sub.endpoint || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) {
      return res.status(400).json({ success: false, message: "Invalid push subscription" });
    }
    const sessUser = req.session && (req.session.user || req.session.candidate);
    const userEmail = (sessUser && sessUser.email) || req.body?.email || null;
    await PushSubscription.findOneAndUpdate(
      { endpoint: sub.endpoint },
      {
        endpoint: sub.endpoint,
        keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
        userEmail: userEmail ? String(userEmail).toLowerCase().trim() : null,
        userAgent: String(req.headers["user-agent"] || "").slice(0, 240)
      },
      { upsert: true, new: true }
    );
    return res.json({ success: true });
  } catch (err) {
    console.error("Push subscribe error:", err.message);
    return res.status(500).json({ success: false, message: "Failed to save subscription" });
  }
});

function getBdDayStartUtc(date = new Date()) {
  const bdOffsetMs = 6 * 60 * 60 * 1000;
  const bdNow = new Date(date.getTime() + bdOffsetMs);
  const bdMidnight = Date.UTC(bdNow.getUTCFullYear(), bdNow.getUTCMonth(), bdNow.getUTCDate());
  return new Date(bdMidnight - bdOffsetMs);
}

router.get("/admin/push/stats", requireAdminAuth, async (req, res) => {
  try {
    const bdOffsetMs = 6 * 60 * 60 * 1000;
    const todayStart = getBdDayStartUtc(new Date());
    const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);
    const last7dStart = new Date(todayStart.getTime() - 6 * 24 * 60 * 60 * 1000);

    const range = String(req.query.range || "7d").toLowerCase();
    let filterStart = null;
    let filterEnd = null;

    if (range === "today") {
      filterStart = todayStart;
      filterEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
    } else if (range === "yesterday") {
      filterStart = yesterdayStart;
      filterEnd = todayStart;
    } else if (range === "7d") {
      filterStart = last7dStart;
      filterEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
    } else if (range === "30d") {
      filterStart = new Date(todayStart.getTime() - 29 * 24 * 60 * 60 * 1000);
      filterEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
    } else if (range === "custom") {
      const fromStr = String(req.query.from || "").trim();
      const toStr = String(req.query.to || "").trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(fromStr)) {
        const [y, m, d] = fromStr.split("-").map(Number);
        filterStart = new Date(Date.UTC(y, m - 1, d) - bdOffsetMs);
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(toStr)) {
        const [y, m, d] = toStr.split("-").map(Number);
        filterEnd = new Date(Date.UTC(y, m - 1, d + 1) - bdOffsetMs);
      }
    }

    const dateQuery = {};
    if (filterStart && filterEnd) dateQuery.createdAt = { $gte: filterStart, $lt: filterEnd };
    else if (filterStart) dateQuery.createdAt = { $gte: filterStart };
    else if (filterEnd) dateQuery.createdAt = { $lt: filterEnd };

    const [
      count,
      todayCount,
      yesterdayCount,
      last7dCount,
      rangeSubscribers,
      logs
    ] = await Promise.all([
      PushSubscription.countDocuments({}),
      PushSubscription.countDocuments({ createdAt: { $gte: todayStart } }),
      PushSubscription.countDocuments({ createdAt: { $gte: yesterdayStart, $lt: todayStart } }),
      PushSubscription.countDocuments({ createdAt: { $gte: last7dStart } }),
      PushSubscription.countDocuments(dateQuery),
      PushLog.find(dateQuery).sort({ createdAt: -1 }).limit(100).lean()
    ]);

    const rangeAlertsSent = logs.length;
    const rangeDelivered = logs.reduce((acc, l) => acc + (Number(l.sent) || 0), 0);
    const rangeFailed = logs.reduce((acc, l) => acc + (Number(l.failed) || 0), 0);
    const rangeRemoved = logs.reduce((acc, l) => acc + (Number(l.removed) || 0), 0);

    return res.json({
      success: true,
      count,
      todayCount,
      yesterdayCount,
      last7dCount,
      range,
      rangeSubscribers,
      rangeAlertsSent,
      rangeDelivered,
      rangeFailed,
      rangeRemoved,
      logs
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/admin/push/send", requireAdminAuth, async (req, res) => {
  try {
    if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
      return res.status(400).json({ success: false, message: "VAPID keys not configured in .env" });
    }
    const title = String(req.body?.title || "IELTS Mockpoint").trim();
    const body = String(req.body?.body || "").trim();
    const url = String(req.body?.url || "/daily-exams").trim();
    if (!body) {
      return res.status(400).json({ success: false, message: "Notification message is required." });
    }

    const subs = await PushSubscription.find({}).lean();
    const payload = JSON.stringify({
      title,
      body,
      url,
      icon: "/mpfavicon.png",
      badge: "/mpfavicon.png"
    });

    let sent = 0;
    let removed = 0;
    let failed = 0;
    const staleEndpoints = [];

    await Promise.all(
      subs.map(async (s) => {
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, payload);
          sent++;
        } catch (err) {
          if (err && (err.statusCode === 410 || err.statusCode === 404)) {
            staleEndpoints.push(s.endpoint);
            removed++;
          } else {
            failed++;
          }
        }
      })
    );

    if (staleEndpoints.length) {
      await PushSubscription.deleteMany({ endpoint: { $in: staleEndpoints } });
    }

    try {
      await PushLog.create({
        title,
        body,
        url,
        total: subs.length,
        sent,
        failed,
        removed,
        source: "manual"
      });
    } catch (logErr) {
      console.error("PushLog save warning:", logErr.message);
    }

    return res.json({ success: true, total: subs.length, sent, removed, failed });
  } catch (err) {
    console.error("Admin push send error:", err);
    return res.status(500).json({ success: false, message: "Failed to send push notifications" });
  }
});

// Upload custom Email Campaign banner image directly to Cloudflare R2
router.post("/admin/upload-email-banner", requireAdminAuth, async (req, res) => {
  try {
    const dataUrl = String(req.body?.dataUrl || "");
    const rawName = String(req.body?.filename || "banner.png").replace(/[^a-zA-Z0-9._-]/g, "_");
    const m = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,(.+)$/i);
    if (!m) {
      return res.status(400).json({ success: false, message: "Please select a valid PNG, JPG, WEBP, or GIF image." });
    }
    const contentType = m[1].toLowerCase();
    const body = Buffer.from(m[2], "base64");
    if (body.length > 5 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: "Image must be under 5 MB." });
    }

    const endpoint = (process.env.R2_ENDPOINT || `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`).replace(/\/+$/, "");
    const bucket = process.env.R2_BUCKET;
    const accessKey = process.env.R2_ACCESS_KEY_ID;
    const secretKey = process.env.R2_SECRET_ACCESS_KEY;
    const publicUrl = (process.env.R2_PUBLIC_URL || "").replace(/\/+$/, "");
    if (!bucket || !accessKey || !secretKey || !publicUrl) {
      return res.status(500).json({ success: false, message: "R2 credentials not configured in .env" });
    }

    const nodeCrypto = require("crypto");
    const key = `email-banners/${Date.now()}-${rawName}`;
    const host = new URL(endpoint).host;
    const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = amzDate.slice(0, 8);
    const hmac = (k, msg) => nodeCrypto.createHmac("sha256", k).update(msg).digest();
    const sha256Hex = (b) => nodeCrypto.createHash("sha256").update(b).digest("hex");

    const canonicalUri = `/${bucket}/${key}`;
    const payloadHash = sha256Hex(body);
    const canonicalHeaders = `host:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
    const signedHeaders = "host;x-amz-content-sha256;x-amz-date";
    const canonicalRequest = `PUT\n${canonicalUri}\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;
    const credentialScope = `${dateStamp}/auto/s3/aws4_request`;
    const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${credentialScope}\n${sha256Hex(canonicalRequest)}`;
    const kSigning = hmac(hmac(hmac(hmac("AWS4" + secretKey, dateStamp), "auto"), "s3"), "aws4_request");
    const signature = nodeCrypto.createHmac("sha256", kSigning).update(stringToSign).digest("hex");

    const r2Res = await fetch(`${endpoint}${canonicalUri}`, {
      method: "PUT",
      headers: {
        "Content-Type": contentType,
        "x-amz-content-sha256": payloadHash,
        "x-amz-date": amzDate,
        Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
      },
      body
    });
    if (!r2Res.ok) {
      return res.status(500).json({ success: false, message: "R2 upload failed: " + r2Res.status });
    }
    return res.json({ success: true, url: `${publicUrl}/${key}` });
  } catch (err) {
    console.error("Email banner upload error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/admin/broadcast-audiences", requireAdminAuth, async (req, res) => {
  try {
    const nowUtc = new Date();
    const BD_OFFSET_MS = 6 * 60 * 60 * 1000;
    const nowBd = new Date(nowUtc.getTime() + BD_OFFSET_MS);
    const startOfTodayBdUtc = new Date(
      Date.UTC(nowBd.getUTCFullYear(), nowBd.getUTCMonth(), nowBd.getUTCDate()) - BD_OFFSET_MS
    );
    const startOf7dBdUtc = new Date(startOfTodayBdUtc.getTime() - 6 * 24 * 60 * 60 * 1000);

    const [allCount, freeCount, todayCount, recent7dCount, recentActiveEmails, allActiveEmails] = await Promise.all([
      Account.countDocuments({}),
      Account.countDocuments({ isPremium: { $ne: true } }),
      Account.countDocuments({ createdAt: { $gte: startOfTodayBdUtc } }),
      Account.countDocuments({ createdAt: { $gte: startOf7dBdUtc } }),
      StudentTestRecord.distinct("userEmail", { createdAt: { $gte: startOf7dBdUtc } }),
      StudentTestRecord.distinct("userEmail", {})
    ]);

    const recentActiveSet = recentActiveEmails.map((e) => String(e || "").toLowerCase().trim()).filter(Boolean);
    const allActiveSet = allActiveEmails.map((e) => String(e || "").toLowerCase().trim()).filter(Boolean);

    const [inactive7dCount, zeroTestCount] = await Promise.all([
      Account.countDocuments({ createdAt: { $lt: startOf7dBdUtc }, email: { $nin: recentActiveSet } }),
      Account.countDocuments({ email: { $nin: allActiveSet } })
    ]);

    return res.json({
      success: true,
      counts: {
        all: allCount,
        free: freeCount,
        today: todayCount,
        recent7d: recent7dCount,
        inactive7d: inactive7dCount,
        zerotest: zeroTestCount
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/admin/broadcast-email", requireAdminAuth, async (req, res) => {
  try {
    const host = process.env.BROADCAST_EMAIL_HOST || "smtp-relay.brevo.com";
    const port = Number(process.env.BROADCAST_EMAIL_PORT || 587);
    const user = process.env.BROADCAST_EMAIL_USER;
    const pass = process.env.BROADCAST_EMAIL_PASS;
    const fromEmail = process.env.BROADCAST_FROM_EMAIL || "ieltsmockpoint@gmail.com";

    if (!user || !pass) {
      return res.status(400).json({
        success: false,
        message: "BROADCAST_EMAIL_USER / BROADCAST_EMAIL_PASS not configured in .env"
      });
    }

    const audience = String(req.body?.audience || "test").toLowerCase();
    const testEmail = String(req.body?.testEmail || "").trim().toLowerCase();
    const customEmailsRaw = String(req.body?.customEmails || "").trim();
    const customFrom = String(req.body?.customFrom || "").trim();
    const customTo = String(req.body?.customTo || "").trim();
    const subject = String(req.body?.subject || "").trim();
    const headline = String(req.body?.headline || subject || "").trim();
    const badgeText = String(req.body?.badgeText || "IELTS MOCKPOINT UPDATE").trim();
    const message = String(req.body?.message || "").trim();
    const ctaText = String(req.body?.ctaText || "Start Free Practice").trim();
    const ctaUrl = String(req.body?.ctaUrl || "https://ieltsmockpoint.com/daily-exams").trim();
    const bannerImage = String(req.body?.bannerImage || "").trim();
    const bannerTheme = String(req.body?.bannerTheme || "navy").trim();
    const maxLimit = Math.min(300, Math.max(1, parseInt(req.body?.limit || "250", 10) || 250));
    const skipCount = Math.max(0, parseInt(req.body?.skip || "0", 10) || 0);

    if (!subject || !message) {
      return res.status(400).json({ success: false, message: "Subject and message are required." });
    }

    const nowUtc = new Date();
    const BD_OFFSET_MS = 6 * 60 * 60 * 1000;
    const nowBd = new Date(nowUtc.getTime() + BD_OFFSET_MS);
    const startOfTodayBdUtc = new Date(
      Date.UTC(nowBd.getUTCFullYear(), nowBd.getUTCMonth(), nowBd.getUTCDate()) - BD_OFFSET_MS
    );
    const startOf7dBdUtc = new Date(startOfTodayBdUtc.getTime() - 6 * 24 * 60 * 60 * 1000);

    let recipients = [];
    let matchedTotal = 0;
    if (audience === "test") {
      if (!testEmail || !testEmail.includes("@")) {
        return res.status(400).json({ success: false, message: "Please enter a valid test email address." });
      }
      recipients = [{ email: testEmail, name: "Admin Test" }];
      matchedTotal = 1;
    } else if (audience === "custom") {
      if (customEmailsRaw) {
        const list = customEmailsRaw.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter((e) => e.includes("@"));
        const unique = [...new Set(list)].slice(0, 300);
        recipients = unique.map((email) => ({ email, name: "Candidate" }));
        matchedTotal = unique.length;
      } else {
        const dateFilter = {};
        if (customFrom) dateFilter.$gte = new Date(customFrom + "T00:00:00.000Z");
        if (customTo) dateFilter.$lte = new Date(customTo + "T23:59:59.999Z");
        const filter = Object.keys(dateFilter).length ? { createdAt: dateFilter } : {};
        matchedTotal = await Account.countDocuments(filter);
        recipients = await Account.find(filter, "email name").sort({ createdAt: -1 }).skip(skipCount).limit(maxLimit).lean();
      }
    } else {
      const filter = {};
      if (audience === "free") {
        filter.isPremium = { $ne: true };
      } else if (audience === "today") {
        filter.createdAt = { $gte: startOfTodayBdUtc };
      } else if (audience === "recent7d") {
        filter.createdAt = { $gte: startOf7dBdUtc };
      } else if (audience === "inactive7d") {
        const recentActive = (await StudentTestRecord.distinct("userEmail", { createdAt: { $gte: startOf7dBdUtc } }))
          .map((e) => String(e || "").toLowerCase().trim())
          .filter(Boolean);
        filter.createdAt = { $lt: startOf7dBdUtc };
        filter.email = { $nin: recentActive };
      } else if (audience === "zerotest") {
        const allActive = (await StudentTestRecord.distinct("userEmail", {}))
          .map((e) => String(e || "").toLowerCase().trim())
          .filter(Boolean);
        filter.email = { $nin: allActive };
      }
      matchedTotal = await Account.countDocuments(filter);
      recipients = await Account.find(filter, "email name")
        .sort({ createdAt: -1 })
        .skip(skipCount)
        .limit(maxLimit)
        .lean();
    }

    if (!recipients.length) {
      return res.json({ success: true, sent: 0, failed: 0, matchedTotal: 0, message: "No recipients matched." });
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });

    const escHtml = (s) =>
      String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

    const buildHtml = (name) => {
      const safeName = escHtml(name || "Candidate");
      const safeHeadline = escHtml(headline || subject);
      const safeBadge = escHtml(badgeText);
      const safeMsg = escHtml(message).replace(/\n/g, "<br>");
      const safeImg = bannerImage ? escHtml(bannerImage) : "";
      const themeGrad = bannerTheme === "red"
        ? "linear-gradient(135deg,#991b1b 0%,#e0202d 100%)"
        : bannerTheme === "emerald"
        ? "linear-gradient(135deg,#065f46 0%,#059669 100%)"
        : "linear-gradient(135deg,#0b2b52 0%,#1565c9 100%)";
      const heroVisual = safeImg
        ? `<a href="${escHtml(ctaUrl)}" target="_blank" style="display:block;text-decoration:none;"><img src="${safeImg}" alt="IELTS Mockpoint" style="width:100%;height:auto;display:block;border-radius:14px;border:1px solid #e2e8f0;border-style:none;"></a>`
        : `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${themeGrad};border-radius:14px;overflow:hidden;">
             <tr><td style="padding:24px 22px;text-align:center;">
               <span style="display:inline-block;background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.28);color:#fde68a;font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;padding:4px 12px;border-radius:999px;margin-bottom:12px;">${safeBadge}</span>
               <div style="color:#ffffff;font-size:20px;font-weight:800;line-height:1.25;margin-bottom:16px;">Authentic Computer-Delivered IELTS</div>
               <table role="presentation" cellspacing="0" cellpadding="0" align="center" style="margin:0 auto;">
                 <tr>
                   <td style="padding:6px 10px;background:#ffffff;border-radius:8px;color:#0b2b52;font-size:11px;font-weight:800;">Listening</td>
                   <td width="6"></td>
                   <td style="padding:6px 10px;background:#ffffff;border-radius:8px;color:#0b2b52;font-size:11px;font-weight:800;">Reading</td>
                   <td width="6"></td>
                   <td style="padding:6px 10px;background:#e0202d;border-radius:8px;color:#ffffff;font-size:11px;font-weight:800;">Writing AI</td>
                   <td width="6"></td>
                   <td style="padding:6px 10px;background:#ffffff;border-radius:8px;color:#0b2b52;font-size:11px;font-weight:800;">Speaking AI</td>
                 </tr>
               </table>
             </td></tr>
           </table>`;

      return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f4f7fb;font-family:'Segoe UI',Arial,sans-serif;color:#1e293b;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 14px;background:#f4f7fb;">
          <tr><td align="center">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 12px 34px rgba(11,43,82,.08);">
              <tr><td style="padding:20px 26px 12px;border-bottom:1px solid #f1f5f9;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="vertical-align:middle;">
                      <img src="https://ieltsmockpoint.com/mpfavicon.png" width="32" height="32" alt="MP" style="vertical-align:middle;border-radius:8px;margin-right:10px;">
                      <span style="font-size:17px;font-weight:800;color:#0b2b52;vertical-align:middle;">IELTS Mockpoint</span>
                    </td>
                    <td align="right" style="vertical-align:middle;">
                      <span style="font-size:11px;font-weight:700;color:#1565c9;background:#eaf2fd;padding:4px 10px;border-radius:999px;">CD Exam Simulator</span>
                    </td>
                  </tr>
                </table>
              </td></tr>
              <tr><td style="padding:20px 26px 8px;">${heroVisual}</td></tr>
              <tr><td style="padding:18px 28px 28px;text-align:center;">
                <h1 style="margin:0 0 12px;color:#0b2b52;font-size:23px;font-weight:800;line-height:1.25;">${safeHeadline}</h1>
                <p style="margin:0 0 10px;font-size:14px;color:#475569;">Hi <strong>${safeName}</strong>,</p>
                <div style="font-size:15px;line-height:1.68;color:#334155;margin:0 auto 24px;max-width:460px;">${safeMsg}</div>
                <a href="${escHtml(ctaUrl)}" style="display:inline-block;background:#1565c9;color:#ffffff;text-decoration:none;font-weight:800;font-size:15px;padding:13px 32px;border-radius:10px;box-shadow:0 6px 18px rgba(21,101,201,.28);">${escHtml(ctaText)} &rarr;</a>
                <p style="margin:24px 0 0;font-size:11px;color:#94a3b8;line-height:1.5;">You are receiving this email because you registered at <a href="https://ieltsmockpoint.com" style="color:#1565c9;text-decoration:none;">ieltsmockpoint.com</a>.</p>
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body></html>`;
    };

    let sent = 0;
    let failed = 0;
    for (const r of recipients) {
      if (!r.email) continue;
      try {
        await transporter.sendMail({
          from: `"IELTS Mockpoint" <${fromEmail}>`,
          to: r.email,
          subject,
          html: buildHtml(r.name)
        });
        sent++;
      } catch (e) {
        failed++;
      }
    }

    return res.json({ success: true, total: recipients.length, matchedTotal, sent, failed });
  } catch (err) {
    console.error("Broadcast email error:", err);
    return res.status(500).json({ success: false, message: err.message || "Broadcast failed" });
  }
});

// =========================================================================
// ADMIN DEEP WRITING & SPEAKING AI ANALYTICS MONITOR
// =========================================================================
router.get("/admin/ai-monitor", requireAdminAuth, async (req, res) => {
  try {
    const range = String(req.query.range || "7d").toLowerCase();
    const typeFilter = String(req.query.type || "all").toLowerCase(); // all | writing | speaking | transcribe
    const statusFilter = String(req.query.status || "all").toLowerCase(); // all | success | failed
    const fromParam = String(req.query.from || "").trim();
    const toParam = String(req.query.to || "").trim();

    const BD_OFFSET_MS = 6 * 60 * 60 * 1000;
    const DAY_MS = 24 * 60 * 60 * 1000;
    const nowUtc = new Date();
    const nowBd = new Date(nowUtc.getTime() + BD_OFFSET_MS);
    const startOfTodayBdUtc = new Date(
      Date.UTC(nowBd.getUTCFullYear(), nowBd.getUTCMonth(), nowBd.getUTCDate()) - BD_OFFSET_MS
    );
    const toBdDateKey = (dt) => new Date(new Date(dt).getTime() + BD_OFFSET_MS).toISOString().slice(0, 10);

    let startDate = null;
    let endDate = null;
    if (range === "today") {
      startDate = startOfTodayBdUtc;
    } else if (range === "yesterday") {
      startDate = new Date(startOfTodayBdUtc.getTime() - DAY_MS);
      endDate = new Date(startOfTodayBdUtc.getTime() - 1);
    } else if (range === "7d") {
      startDate = new Date(startOfTodayBdUtc.getTime() - 6 * DAY_MS);
    } else if (range === "30d") {
      startDate = new Date(startOfTodayBdUtc.getTime() - 29 * DAY_MS);
    } else if (range === "custom") {
      if (fromParam) {
        const [y, m, d] = fromParam.split("-").map(Number);
        if (y && m && d) startDate = new Date(Date.UTC(y, m - 1, d) - BD_OFFSET_MS);
      }
      if (toParam) {
        const [y, m, d] = toParam.split("-").map(Number);
        if (y && m && d) endDate = new Date(Date.UTC(y, m - 1, d + 1) - BD_OFFSET_MS - 1);
      }
    }

    const hasDateFilter = Boolean(startDate || endDate);
    const dateCond = {};
    if (startDate) dateCond.$gte = startDate;
    if (endDate) dateCond.$lte = endDate;

    const AiEvalLog = require("../models/AiEvalLog");
    const wsFilter = {
      $or: [
        { module: { $in: ["writing", "speaking"] } },
        { testType: /writing|speaking/i },
        { testId: /writing|speaking/i }
      ]
    };
    const recQuery = hasDateFilter
      ? { $and: [wsFilter, { $or: [{ completedAt: dateCond }, { lastSavedAt: dateCond }, { createdAt: dateCond }] }] }
      : wsFilter;
    const guestQuery = hasDateFilter ? { $and: [wsFilter, { completedAt: dateCond }] } : wsFilter;

    const [logs, studentRecs, guestRecs, quotaRows] = await Promise.all([
      AiEvalLog.find(hasDateFilter ? { createdAt: dateCond } : {}).sort({ createdAt: -1 }).limit(1000).lean(),
      StudentTestRecord.find(recQuery, {
        userEmail: 1, testId: 1, title: 1, testType: 1, module: 1,
        writingBand: 1, speakingBand: 1, overallBand: 1, status: 1,
        completedAt: 1, lastSavedAt: 1, createdAt: 1
      }).lean(),
      GuestTestAttempt.find(guestQuery).lean(),
      DailyAiUsage.find(hasDateFilter ? { updatedAt: dateCond } : {}, { writingCount: 1, speakingCount: 1, totalCount: 1, date: 1 }).lean()
    ]);

    const summary = {
      writing: { submissions: 0, completed: 0, inProgress: 0, avgBand: 0, _bSum: 0, _bCnt: 0, aiCalls: 0, aiSuccess: 0, aiFailed: 0, avgMs: 0, _msSum: 0, _msCnt: 0 },
      speaking: { started: 0, completed: 0, dropoff: 0, dropoffPct: 0, avgBand: 0, _bSum: 0, _bCnt: 0, aiCalls: 0, aiSuccess: 0, aiFailed: 0, avgMs: 0, _msSum: 0, _msCnt: 0, fullTest: 0, part1: 0, part2: 0, part3: 0 },
      transcribe: { aiCalls: 0, aiSuccess: 0, aiFailed: 0, avgMs: 0, _msSum: 0, _msCnt: 0 },
      overall: { totalAiCalls: 0, totalSuccess: 0, totalFailed: 0, successRatePct: 100, quotaWritingCalls: 0, quotaSpeakingCalls: 0 }
    };

    for (const q of quotaRows) {
      summary.overall.quotaWritingCalls += Number(q.writingCount || 0);
      summary.overall.quotaSpeakingCalls += Number(q.speakingCount || 0);
    }

    const dailyMap = new Map();
    const ensureDay = (k) => {
      if (!dailyMap.has(k)) dailyMap.set(k, { date: k, writingSub: 0, speakingSub: 0, aiSuccess: 0, aiFailed: 0 });
      return dailyMap.get(k);
    };
    if (range === "7d" || range === "30d") {
      const days = range === "7d" ? 7 : 30;
      for (let i = days - 1; i >= 0; i--) ensureDay(toBdDateKey(new Date(startOfTodayBdUtc.getTime() - i * DAY_MS)));
    }

    const modelMap = new Map();
    const filteredLogs = [];
    for (const log of logs) {
      const t = log.type === "speaking" ? "speaking" : (log.type === "transcribe" ? "transcribe" : "writing");
      const st = log.status === "failed" ? "failed" : "success";
      const bucket = summary[t];
      bucket.aiCalls++;
      summary.overall.totalAiCalls++;
      if (st === "success") {
        bucket.aiSuccess++;
        summary.overall.totalSuccess++;
      } else {
        bucket.aiFailed++;
        summary.overall.totalFailed++;
      }
      const dMs = Number(log.durationMs || 0);
      if (dMs > 0) { bucket._msSum += dMs; bucket._msCnt++; }

      if (log.createdAt) {
        const dbk = ensureDay(toBdDateKey(log.createdAt));
        if (st === "success") dbk.aiSuccess++; else dbk.aiFailed++;
      }

      const mk = `${t}::${log.provider || "unknown"}::${log.model || "unknown"}`;
      if (!modelMap.has(mk)) {
        modelMap.set(mk, { type: t, provider: log.provider || "unknown", model: log.model || "unknown", count: 0, success: 0, failed: 0, _msSum: 0, _msCnt: 0 });
      }
      const me = modelMap.get(mk);
      me.count++;
      if (st === "success") me.success++; else me.failed++;
      if (dMs > 0) { me._msSum += dMs; me._msCnt++; }

      if ((typeFilter === "all" || typeFilter === t) && (statusFilter === "all" || statusFilter === st)) {
        if (filteredLogs.length < 200) {
          filteredLogs.push({
            type: t,
            status: st,
            provider: log.provider || "",
            model: log.model || "",
            durationMs: dMs,
            error: log.error || "",
            testId: log.testId || "",
            part: log.part || "",
            userEmail: log.userEmail || "Guest",
            at: log.createdAt
          });
        }
      }
    }

    const bandBuckets = ["4.0", "4.5", "5.0", "5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"];
    const bandMap = new Map(bandBuckets.map(b => [b, { band: b, writing: 0, speaking: 0 }]));
    const snapHalf = (v) => {
      const n = Number(v);
      if (!n || isNaN(n) || n < 1) return null;
      const clamped = Math.max(4.0, Math.min(9.0, Math.round(n * 2) / 2));
      return clamped.toFixed(1);
    };

    const topWritingMap = new Map();
    const topSpeakingMap = new Map();
    const submissions = [];

    const allRecs = [
      ...studentRecs.map(r => ({ ...r, _isGuest: false })),
      ...guestRecs.map(g => ({ ...g, userEmail: "Guest Visitor", _isGuest: true }))
    ].sort((a, b) => new Date(b.completedAt || b.lastSavedAt || b.createdAt || 0) - new Date(a.completedAt || a.lastSavedAt || a.createdAt || 0));

    for (const r of allRecs) {
      const mod = String(r.module || "").toLowerCase();
      const comb = `${r.testId || ""} ${r.title || ""} ${r.testType || ""} ${mod}`.toLowerCase();
      const isSpeak = mod.includes("speak") || comb.includes("speaking");
      const kind = isSpeak ? "speaking" : "writing";
      const st = r.status === "in-progress" ? "in-progress" : "completed";
      const evAt = r.completedAt || r.lastSavedAt || r.createdAt;
      const band = Number(isSpeak ? (r.speakingBand || r.overallBand || 0) : (r.writingBand || r.overallBand || 0));
      const cleanTitle = String(r.title || r.testId || (isSpeak ? "Speaking Test" : "Writing Test")).trim();

      if (evAt) {
        const dbk = ensureDay(toBdDateKey(evAt));
        if (isSpeak) dbk.speakingSub++; else dbk.writingSub++;
      }

      if (isSpeak) {
        summary.speaking.started++;
        if (st === "completed") summary.speaking.completed++; else summary.speaking.dropoff++;
        if (/part\s*1|[-_]p1\b/i.test(comb)) summary.speaking.part1++;
        else if (/part\s*2|[-_]p2\b/i.test(comb)) summary.speaking.part2++;
        else if (/part\s*3|[-_]p3\b/i.test(comb)) summary.speaking.part3++;
        else summary.speaking.fullTest++;
        if (band > 0) { summary.speaking._bSum += band; summary.speaking._bCnt++; }
        const bk = snapHalf(band);
        if (bk && bandMap.has(bk)) bandMap.get(bk).speaking++;

        const sk = cleanTitle.toLowerCase();
        if (!topSpeakingMap.has(sk)) topSpeakingMap.set(sk, { title: cleanTitle, total: 0, completed: 0, dropoff: 0, _bSum: 0, _bCnt: 0 });
        const se = topSpeakingMap.get(sk);
        se.total++;
        if (st === "completed") se.completed++; else se.dropoff++;
        if (band > 0) { se._bSum += band; se._bCnt++; }
      } else {
        summary.writing.submissions++;
        if (st === "completed") summary.writing.completed++; else summary.writing.inProgress++;
        if (band > 0) { summary.writing._bSum += band; summary.writing._bCnt++; }
        const bk = snapHalf(band);
        if (bk && bandMap.has(bk)) bandMap.get(bk).writing++;

        const wk = cleanTitle.toLowerCase();
        if (!topWritingMap.has(wk)) topWritingMap.set(wk, { title: cleanTitle, total: 0, completed: 0, _bSum: 0, _bCnt: 0 });
        const we = topWritingMap.get(wk);
        we.total++;
        if (st === "completed") we.completed++;
        if (band > 0) { we._bSum += band; we._bCnt++; }
      }

      if (submissions.length < 150) {
        submissions.push({
          kind,
          userEmail: r.userEmail || "Guest Visitor",
          isGuest: Boolean(r._isGuest),
          title: cleanTitle,
          status: st,
          band: band > 0 ? band.toFixed(1) : "--",
          at: evAt
        });
      }
    }

    summary.writing.avgBand = summary.writing._bCnt ? Number((summary.writing._bSum / summary.writing._bCnt).toFixed(1)) : 0;
    summary.writing.avgMs = summary.writing._msCnt ? Math.round(summary.writing._msSum / summary.writing._msCnt) : 0;
    delete summary.writing._bSum; delete summary.writing._bCnt; delete summary.writing._msSum; delete summary.writing._msCnt;

    summary.speaking.avgBand = summary.speaking._bCnt ? Number((summary.speaking._bSum / summary.speaking._bCnt).toFixed(1)) : 0;
    summary.speaking.avgMs = summary.speaking._msCnt ? Math.round(summary.speaking._msSum / summary.speaking._msCnt) : 0;
    summary.speaking.dropoffPct = summary.speaking.started > 0 ? Math.round((summary.speaking.dropoff / summary.speaking.started) * 100) : 0;
    delete summary.speaking._bSum; delete summary.speaking._bCnt; delete summary.speaking._msSum; delete summary.speaking._msCnt;

    summary.transcribe.avgMs = summary.transcribe._msCnt ? Math.round(summary.transcribe._msSum / summary.transcribe._msCnt) : 0;
    delete summary.transcribe._msSum; delete summary.transcribe._msCnt;

    summary.overall.successRatePct = summary.overall.totalAiCalls > 0
      ? Math.round((summary.overall.totalSuccess / summary.overall.totalAiCalls) * 100)
      : 100;

    const modelBreakdown = Array.from(modelMap.values())
      .map(m => ({
        type: m.type,
        provider: m.provider,
        model: m.model,
        count: m.count,
        success: m.success,
        failed: m.failed,
        successRatePct: m.count ? Math.round((m.success / m.count) * 100) : 100,
        avgMs: m._msCnt ? Math.round(m._msSum / m._msCnt) : 0
      }))
      .sort((a, b) => b.count - a.count);

    const topWritingPrompts = Array.from(topWritingMap.values())
      .map(w => ({ title: w.title, total: w.total, completed: w.completed, avgBand: w._bCnt ? Number((w._bSum / w._bCnt).toFixed(1)) : 0 }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    const topSpeakingTests = Array.from(topSpeakingMap.values())
      .map(s => ({ title: s.title, total: s.total, completed: s.completed, dropoff: s.dropoff, avgBand: s._bCnt ? Number((s._bSum / s._bCnt).toFixed(1)) : 0 }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    return res.json({
      success: true,
      summary,
      dailySeries: Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
      modelBreakdown,
      bandDistribution: Array.from(bandMap.values()),
      topWritingPrompts,
      topSpeakingTests,
      aiLogs: filteredLogs,
      submissions
    });
  } catch (err) {
    console.error("AI Monitor Analytics Error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to load AI monitor" });
  }
});

module.exports = router;