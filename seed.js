require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./src/models/User");
const Item = require("./src/models/Item");

const samples = [
 ["Black water bottle","found","Accessories","Matte black bottle with a small scratch near the cap.","Library entrance","2026-11-20"],
 ["Student ID card","lost","ID Cards","University ID card in a transparent holder.","Main cafeteria","2026-11-21"],
 ["Blue umbrella","found","Accessories","Foldable blue umbrella left beside the benches.","Central courtyard","2026-11-19"],
 ["Scientific calculator","lost","Electronics","Casio calculator with initials written on the back.","Block B, Room 204","2026-11-22"],
 ["Wireless earbuds case","found","Electronics","White charging case; earbuds were inside.","Computer lab","2026-11-18"],
 ["Grey hoodie","lost","Clothing","Grey hoodie, medium size, university logo on front.","Sports complex","2026-11-17"],
 ["Notebook - Mathematics","found","Books & Notes","Spiral notebook with a red cover.","Lecture Hall 3","2026-11-23"],
 ["House keys","lost","Keys","Two silver keys with a small green keychain.","Parking area","2026-11-24"],
 ["Lunch box","found","Personal Items","Steel lunch box in a navy blue carry bag.","Student lounge","2026-11-25"],
 ["USB flash drive","lost","Electronics","32GB black USB drive with a blue cap.","Innovation lab","2026-11-26"]
];

async function upsertAccount({ name, email, password, role }) {
  const passwordHash = await bcrypt.hash(password, 12);
  return User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { $set: { name, email: email.toLowerCase(), password: passwordHash, role } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
}

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/campus_lost_found");
  const admin = await upsertAccount({
    name: "Sai Srinivas Raju",
    email: process.env.ADMIN_EMAIL || "saisrinivas45@gmail.com",
    password: process.env.ADMIN_PASSWORD || "saisrinivas@45",
    role: "admin"
  });
  const student = await upsertAccount({
    name: "Karthik Varma",
    email: process.env.STUDENT_EMAIL || "karthikvarma@gmail.com",
    password: process.env.STUDENT_PASSWORD || "sathish@45",
    role: "user"
  });
  if (await Item.countDocuments() === 0) {
    await Item.insertMany(samples.map(s => ({
      title: s[0], type: s[1], category: s[2], description: s[3],
      location: s[4], date: new Date(s[5]), owner: student._id, status: "open"
    })));
  }
  console.log("Seed complete.");
  console.log("Admin account:", admin.email, "| role:", admin.role);
  console.log("Student account:", student.email, "| role:", student.role);
  await mongoose.disconnect();
})().catch(async error => {
  console.error(error);
  try { await mongoose.disconnect(); } catch (_) {}
  process.exit(1);
});
