/*
  Warnings:

  - You are about to drop the column `presence` on the `Attendance` table. All the data in the column will be lost.
  - You are about to drop the column `firstname` on the `Parent` table. All the data in the column will be lost.
  - You are about to drop the column `img` on the `Parent` table. All the data in the column will be lost.
  - You are about to drop the column `dateOfBirth` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `firstname` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `subjectName` on the `Subject` table. All the data in the column will be lost.
  - You are about to drop the column `firstname` on the `Teacher` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name]` on the table `Subject` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `present` to the `Attendance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Lesson` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Parent` table without a default value. This is not possible if the table is not empty.
  - Made the column `address` on table `Parent` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `birthday` to the `Student` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Student` table without a default value. This is not possible if the table is not empty.
  - Made the column `address` on table `Student` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `name` to the `Subject` table without a default value. This is not possible if the table is not empty.
  - Added the required column `birthday` to the `Teacher` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Teacher` table without a default value. This is not possible if the table is not empty.
  - Made the column `address` on table `Teacher` required. This step will fail if there are existing NULL values in that column.
  - Made the column `bloodType` on table `Teacher` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Class" DROP CONSTRAINT "Class_supervisorId_fkey";

-- DropIndex
DROP INDEX "Subject_subjectName_key";

-- AlterTable
ALTER TABLE "Attendance" DROP COLUMN "presence",
ADD COLUMN     "present" BOOLEAN NOT NULL;

-- AlterTable
ALTER TABLE "Class" ALTER COLUMN "supervisorId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Lesson" ADD COLUMN     "name" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Parent" DROP COLUMN "firstname",
DROP COLUMN "img",
ADD COLUMN     "name" TEXT NOT NULL,
ALTER COLUMN "address" SET NOT NULL;

-- AlterTable
ALTER TABLE "Student" DROP COLUMN "dateOfBirth",
DROP COLUMN "firstname",
ADD COLUMN     "birthday" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "name" TEXT NOT NULL,
ALTER COLUMN "address" SET NOT NULL;

-- AlterTable
ALTER TABLE "Subject" DROP COLUMN "subjectName",
ADD COLUMN     "name" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Teacher" DROP COLUMN "firstname",
ADD COLUMN     "birthday" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "name" TEXT NOT NULL,
ALTER COLUMN "phone" DROP NOT NULL,
ALTER COLUMN "address" SET NOT NULL,
ALTER COLUMN "bloodType" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Subject_name_key" ON "Subject"("name");

-- AddForeignKey
ALTER TABLE "Class" ADD CONSTRAINT "Class_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "Teacher"("id") ON DELETE SET NULL ON UPDATE CASCADE;
