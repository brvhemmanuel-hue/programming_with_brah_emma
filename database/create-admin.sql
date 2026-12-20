-- Creates (or resets) the admin login. Run in Neon SQL Editor AFTER neon-database.sql
INSERT INTO "User" ("id","name","email","passwordHash","role")
VALUES ('adminb81813d8ba331db1','Brah Emma','admin111@gmail.com','$2b$12$XnM3F4XM9YFQAeZNVWhq1uT0mwZ/FjzeJcXETe6WhXvAXEnQQhZrq','ADMIN')
ON CONFLICT ("email") DO UPDATE SET "passwordHash"=EXCLUDED."passwordHash","role"='ADMIN';
