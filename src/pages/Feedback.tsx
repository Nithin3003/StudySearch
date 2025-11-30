import SidebarLayout from '../components/SidebarLayout';
import FeedbackForm from '../components/Feedback';
import Footer from '../components/Footer';

export default function Feedback() {
    return (
        <SidebarLayout sidebarPosition="left">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <FeedbackForm />
            </div>
            <Footer/> 
        </SidebarLayout>
    );
}
