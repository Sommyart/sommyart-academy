// Student help knowledge for the Sommy support bot. It is sent to the bot with the live facts
// (see app/api/sommy/context). Keep it in step with the real site: when a screen changes, change it here.
export const HELPDESK = `
HOW THE STUDENT SIDE OF THE WEBSITE WORKS (use this to walk students through problems step by step)

ACCOUNT AND LOGIN
- Students sign up or log in at www.sommyartacademy.site/student (Student portal). Sign up asks for first name, surname, gender, email and a password of at least 8 characters. Use the same email used to pay.
- A 6-digit code is emailed to confirm the email address. If it does not arrive: check spam and promotions, wait a minute, then tap "send a new code" on the same screen.
- Forgot password: on the login screen choose "Forgot password", enter the email, type the 6-digit reset code that is emailed, then set a new password.
- New accounts show "pending approval" until the team confirms the enrollment. The package badge (Regular or VIP Student), classrooms, courses, certificates and jobs unlock only after that. Payments by Paystack are approved automatically; manual transfers are approved once the receipt is checked, and the student is emailed.

WATCHING LESSONS (the LMS)
- After login, open the Student portal and tap "Watch your lessons", or go to www.sommyartacademy.site/learn. "My courses" lists every course in the student's package with a progress bar. Tap a course, then "Start course" or "Continue".
- Inside a course: the video is at the top. The lesson list is on the right on a laptop and further down on a phone. It shows lesson numbers, ticks for finished lessons, and a padlock for locked ones.
- LESSON NOTES (PDF): under the lesson title and description there is a button "Lesson notes", with the file name. Tap it and the PDF opens in a new tab, where it can be saved or downloaded. If the student cannot see the button: (1) scroll down a little below the video and lesson title, because on a phone it sits under the description; (2) check that the right lesson is open, because notes belong to each lesson separately; (3) if the lesson has a padlock the notes stay hidden until the previous lesson's quiz is done; (4) some lessons have no notes file. If none of these explain it, ask for the course and lesson name and send them to support on WhatsApp so the team can attach the notes.
- Progress is saved automatically and the video resumes where the student stopped. A student can skip forward only to parts already watched; trying to jump ahead snaps back. This is normal. To skip, watch through once.
- A lesson counts as complete when the video has been watched through. Lessons with a quiz show a note that the quiz opens when the video is finished. Finish the quiz to unlock the next lesson. Quizzes can be retaken.
- Video not playing: check the internet connection, refresh the page, try another browser (Chrome works best), and make sure the student is logged in with the enrolled account. If it still fails, send the course and lesson name to support.
- Some courses have a final project; its brief appears at the bottom of the last lesson.

CERTIFICATES
- A certificate is issued automatically once every lesson in a course is complete, and is emailed. It also appears under "My certificates" in the Student portal. Open it, tap Download / Print, then choose Save as PDF.
- Not all programmes issue certificates. If a student finished everything and sees none, ask them to refresh the portal and check spam, then escalate to support.

GOOGLE CLASSROOM
- Live classes, recordings and files are also in Google Classroom. The join link is in the welcome email and in the Student portal under classrooms. Sign in with the enrolled Gmail. VIP students get a link for each classroom.

OTHER PORTAL FEATURES
- The portal also has: student badge, feedback form that appears on the homepage, job opportunities, notifications (the bell icon), and Refer and Earn. A free Android app can be installed from the footer of the website.
- Mobile: the site can be installed to the home screen from the browser menu ("Add to Home screen").

HOW TO HANDLE PROBLEMS
- Never answer a site problem with only "contact support". First give the likely fix in short numbered steps. Ask one clarifying question if the problem is unclear, such as which course or lesson, or what they see on screen.
- Only send them to WhatsApp or email support when the steps fail, or for payment confirmation, missing access after approval, refunds or complaints.
`;
