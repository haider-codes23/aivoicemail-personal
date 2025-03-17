
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/Footer";

export default function Privacy() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-12 md:py-24">
        <div className="max-w-4xl mx-auto prose prose-slate">
          <h1 className="text-3xl font-bold mb-6">Cheslin Privacy Policy</h1>
          
          <p className="mb-6">
            Cheslin is a website that provides AI phone calls and an AI voicemail system among other tools and services. 
            This privacy policy will explain how Cheslin uses the personal data we collect from you when you use our website.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">What data do we collect?</h2>
          <p>Cheslin collects the following data:</p>
          <ul className="list-disc pl-6 mb-6">
            <li>Personal identification information (Name, email address, phone number, etc.)</li>
            <li>Your client's information provided for the purposes of administering the service.</li>
            <li>Data from all phone calls dispatched, including the transcript.</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4">How do we collect your data?</h2>
          <p>
            You directly provide Cheslin with most of the data we collect. We collect data and process data when you:
          </p>
          <ul className="list-disc pl-6 mb-6">
            <li>Register online or place an order for any of our products or services.</li>
            <li>Voluntarily complete a customer survey or provide feedback on any of our message boards or via email.</li>
            <li>Use or view our website via your browser's cookies.</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4">How will we use your data?</h2>
          <p>Cheslin collects your data so that we can:</p>
          <ul className="list-disc pl-6 mb-6">
            <li>Process your order, manage your account.</li>
            <li>Email you with special offers on other products and services we think you might like.</li>
            <li>
              If you agree, Cheslin will share your data with our partner companies so that they may offer you their products and services. 
              When Cheslin processes your order, it may send your data to, and also use the resulting information from, 
              credit reference agencies to prevent fraudulent purchases.
            </li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4">How do we store your data?</h2>
          <p className="mb-6">
            Cheslin securely stores your data with our third-party service providers, including but not limited to Bland AI, 
            Relevance AI, and our database provider, Supabase. Cheslin will keep your data stored in our Supabase database 
            for an indefinite time unless requested to be deleted.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">Marketing</h2>
          <p className="mb-6">
            Cheslin would like to send you information about products and services of ours that we think you might like, 
            as well as those of our partner companies. If you have agreed to receive marketing, you may always opt out at a later date. 
            You have the right at any time to stop Cheslin from contacting you for marketing purposes or giving your data to other 
            members of the Cheslin Group. If you no longer wish to be contacted for marketing purposes, please click here.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">What are your data protection rights?</h2>
          <p>
            Cheslin would like to make sure you are fully aware of all of your data protection rights. 
            Every user is entitled to the following:
          </p>
          <ul className="list-disc pl-6 mb-6">
            <li>
              <strong>The right to access</strong> - You have the right to request Cheslin for copies of your personal data. 
              We may charge you a small fee for this service.
            </li>
            <li>
              <strong>The right to rectification</strong> - You have the right to request that Cheslin correct any information 
              you believe is inaccurate. You also have the right to request Cheslin to complete information you believe is incomplete.
            </li>
            <li>
              <strong>The right to erasure</strong> - You have the right to request that Cheslin erase your personal data, 
              under certain conditions.
            </li>
            <li>
              <strong>The right to restrict processing</strong> - You have the right to request that Cheslin restrict the 
              processing of your personal data, under certain conditions.
            </li>
            <li>
              <strong>The right to object to processing</strong> - You have the right to object to Cheslin's processing of 
              your personal data, under certain conditions.
            </li>
            <li>
              <strong>The right to data portability</strong> - You have the right to request that Cheslin transfer the data 
              that we have collected to another organization, or directly to you, under certain conditions.
            </li>
          </ul>
          <p className="mb-6">
            If you make a request, we have one month to respond to you. If you would like to exercise any of these rights, 
            please contact us at our email: <a href="mailto:tom@usecheslin.com" className="text-violet-600 hover:underline">tom@usecheslin.com</a>, 
            call us at +447778885361, or write to us.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">What are cookies?</h2>
          <p className="mb-6">
            Cookies are text files placed on your computer to collect standard Internet log information and visitor behavior information. 
            When you visit our websites, we may collect information from you automatically through cookies or similar technology. 
            For further information, visit <a href="https://allaboutcookies.org" target="_blank" rel="noopener noreferrer" className="text-violet-600 hover:underline">allaboutcookies.org</a>.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">How do we use cookies?</h2>
          <p>Cheslin uses cookies in a range of ways to improve your experience on our website, including:</p>
          <ul className="list-disc pl-6 mb-6">
            <li>Keeping you signed in</li>
            <li>Understanding how you use our website</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4">What types of cookies do we use?</h2>
          <p>There are a number of different types of cookies; however, our website uses:</p>
          <ul className="list-disc pl-6 mb-6">
            <li>
              <strong>Functionality</strong> - Cheslin uses these cookies so that we recognize you on our website and remember 
              your previously selected preferences. These could include what language you prefer and the location you are in. 
              A mix of first-party and third-party cookies are used.
            </li>
            <li>
              <strong>Advertising</strong> - Cheslin uses these cookies to collect information about your visit to our website, 
              the content you viewed, the links you followed, and information about your browser, device, and your IP address. 
              Cheslin sometimes shares some limited aspects of this data with third parties for advertising purposes. 
              We may also share online data collected through cookies with our advertising partners. This means that when you 
              visit another website, you may be shown advertising based on your browsing patterns on our website.
            </li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4">How to manage cookies</h2>
          <p className="mb-6">
            You can set your browser not to accept cookies, and the above website tells you how to remove cookies from your browser. 
            However, in a few cases, some of our website features may not function as a result.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">Privacy policies of other websites</h2>
          <p className="mb-6">
            The Cheslin website contains links to other websites. Our privacy policy applies only to our website, 
            so if you click on a link to another website, you should read their privacy policy.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">Changes to our privacy policy</h2>
          <p className="mb-6">
            Cheslin keeps its privacy policy under regular review and places any updates on this web page. 
            This privacy policy was last updated on 12th January 2024.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">How to contact us</h2>
          <p className="mb-6">
            If you have any questions about Cheslin's privacy policy, the data we hold on you, or you would like 
            to exercise one of your data protection rights, please do not hesitate to contact us.<br />
            Email us at: <a href="mailto:tom@usecheslin.com" className="text-violet-600 hover:underline">tom@usecheslin.com</a><br />
            Call us: +447778885361
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">How to contact the appropriate authorities</h2>
          <p className="mb-6">
            Should you wish to report a complaint or if you feel that Cheslin has not addressed your concern in a 
            satisfactory manner, you may contact the Information Commissioner's Office.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
