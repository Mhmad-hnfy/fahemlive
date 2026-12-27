import TeachersFinder from "@/Components/TeachersFinder";
import Footer from "@/Components/Footer";

export default function TeamPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex-1">
        <TeachersFinder />
      </div>
      <Footer />
    </div>
  );
}
