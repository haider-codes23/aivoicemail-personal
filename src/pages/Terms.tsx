import Navbar from "@/components/navbar/Navbar";
import { Footer } from "@/components/ui/footer";
import { Link } from "react-router-dom";

export default function Terms() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-12 md:py-24">
        <div className="max-w-4xl mx-auto prose prose-slate">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Terms of Service</h1>
          <p className="text-lg text-slate-600">Last updated: {new Date().toLocaleDateString()}</p>
          
          <h2 className="text-2xl font-semibold mt-8 mb-4">1. Introduction</h2>
          <p>
            This document sets forth the terms and conditions governing the access to and use of the Aani 
            software-as-a-service (SaaS) platform (hereinafter referred to as "Aani" or the "Service") 
            provided by Aani Labs pty ltd (hereinafter referred to as "Aani Labs" or the "Provider"). 
            Aani is a SaaS platform designed to provide businesses operating within the United Kingdom 
            with conversational artificial intelligence (AI) agents. These AI agents are capable of interacting 
            with customers over the telephone, facilitating service bookings, and responding to customer inquiries, 
            among other functionalities.
          </p>
          <p>
            It is imperative that all users of the Aani Service carefully read, understand, and agree to these 
            Terms of Service before commencing use of the platform. This agreement constitutes a legally binding 
            contract between the User and Aani Labs. The terms and conditions outlined herein are governed by 
            and shall be construed in accordance with the laws of the United Kingdom.
          </p>
          <p>
            The fundamental nature of a SaaS agreement involves the provision of software services to a customer 
            via the internet. This document serves to regulate the legal relationship between Aani Labs as the 
            service provider and its customers, defining the obligations, rights, and restrictions related to the 
            use of the Aani platform. Establishing a clear understanding of these terms from the outset is 
            crucial for a legally sound and mutually beneficial relationship. The specification of the United 
            Kingdom as the governing jurisdiction ensures that the legal framework for interpreting and enforcing 
            this agreement is clearly established, mitigating potential complexities arising from differing legal systems.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">2. Definitions</h2>
          <p>For the purposes of this Agreement, the following terms shall have the meanings ascribed to them below:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>"Agreement"</strong> means these Terms of Service, together with the Privacy Policy and any other documents expressly incorporated by reference herein.</li>
            <li><strong>"Aani" or "Service"</strong> means the software-as-a-service platform provided by Aani Labs, offering conversational AI agent functionalities.</li>
            <li><strong>"Aani Labs" or "Provider"</strong> means Aani Labs pty ltd, the provider of the Aani Service.</li>
            <li><strong>"User" or "Customer"</strong> means any business or individual accessing and using the Aani Service.</li>
            <li><strong>"Account"</strong> means the unique account created by the User to access and use the Aani Service.</li>
            <li><strong>"User Data"</strong> means any data, information, or content inputted, uploaded, or processed by the User through the Aani Service. This includes, but is not limited to, customer information, booking details, and questions posed to the AI agents.</li>
            <li><strong>"Conversational AI Agent"</strong> means the artificial intelligence-powered software component of the Aani Service that interacts with customers through voice communication.</li>
            <li><strong>"Hallucination"</strong> means the generation of false, inaccurate, or misleading information by the Conversational AI Agent. This refers to instances where the AI fabricates responses or provides information that is not factually correct or supported by the data it has been trained on.</li>
            <li><strong>"Intellectual Property Rights"</strong> means all patents, rights to inventions, copyright and related rights, moral rights, trademarks, service marks, trade names, business names, domain names, rights in get-up, goodwill and the right to sue for passing off, rights in designs, rights in computer software, database rights, rights to use, and protect the confidentiality of, confidential information (including know-how and trade secrets), and all other intellectual property rights, in each case whether registered or unregistered and including all applications and rights to apply for and be granted, renewals or extensions of, and rights to claim priority from, such rights and all similar or equivalent rights or forms of protection which subsist or will subsist now or in the future in any part of the world.</li>
            <li><strong>"Data Processing Agreement" or "DPA"</strong> means the separate agreement between Aani Labs and the User governing the processing of personal data in accordance with the UK GDPR.</li>
            <li><strong>"Effective Date"</strong> means the date on which the User first accesses or uses the Aani Service or agrees to these Terms, whichever is earlier.</li>
            <li><strong>"Term"</strong> means the duration of the Agreement, as specified in Section 11.</li>
            <li><strong>"Fees"</strong> means the charges payable by the User for access to and use of the Aani Service, as set forth in Section 10.</li>
            <li><strong>"Malicious Code"</strong> means any virus, worm, trojan horse, logic bomb, or other software or code that is designed to disrupt, damage, or gain unauthorized access to a computer system or network.</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4">3. Acceptance of Terms</h2>
          <p>
            By accessing or using the Aani Service, the User unequivocally agrees to be bound by these Terms of Service.
            This Agreement becomes effective on the date the User first accesses or uses the Service, indicating the 
            commencement of the contractual relationship between the User and Aani Labs. If the User does not fully 
            agree with all the terms and conditions stipulated herein, they must refrain from using the Aani Service. 
            Aani Labs may implement a mechanism requiring explicit acceptance of these Terms, such as a mandatory 
            checkbox during the account creation process, to provide a clear record of the User's agreement.
          </p>
          <p>
            The act of using the Aani Service signifies the User's consent to these terms, establishing a legally 
            binding agreement. Requiring explicit acceptance further strengthens the legal enforceability of this 
            Agreement by providing clear evidence that the User was aware of and consented to the conditions of use. 
            The Effective Date marks the commencement of the contractual obligations for both parties, providing a 
            clear starting point for the Agreement's duration and applicability.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">4. Description of Services</h2>
          <p>
            The Aani Service provides businesses in the United Kingdom with access to sophisticated conversational 
            AI agents designed to enhance customer interaction. The core functionalities of the platform include the 
            ability for these AI agents to engage with customers over the telephone, efficiently manage service bookings 
            and appointments, and accurately answer a wide range of customer questions. The Aani platform may also 
            offer additional features and functionalities as detailed on the Aani website or within the Service itself.
          </p>
          <p>
            It is critical for Users to understand that Aani leverages artificial intelligence, a field of technology 
            that is continually evolving and inherently possesses certain limitations. Consequently, Users are explicitly 
            advised that the AI agents integrated into the Aani Service may, at times, generate inaccurate or incorrect 
            information, a phenomenon commonly referred to as "hallucinations". Furthermore, Users should be aware that, 
            as with any software platform, the Aani Service may contain bugs, errors, or other defects that could 
            potentially affect its functionality. Aani Labs may offer Service Level Agreements (SLAs) that outline 
            expected uptime and performance standards for the Service; if applicable, these SLAs will be referenced 
            separately or detailed within this document.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">5. User Accounts and Responsibilities</h2>
          <p>
            To access and utilize the Aani Service, Users will be required to create an Account by completing the 
            registration process as outlined on the Aani website or within the Service. Users are solely responsible 
            for maintaining the confidentiality of their Account login credentials, including usernames and passwords, 
            and must not share these credentials with any third parties. Furthermore, Users are responsible for all 
            activities that occur under their Account, regardless of whether such activities were authorized by the User.
          </p>
          <p>
            Users agree to use the Aani Service in compliance with all applicable laws, rules, and regulations, 
            including but not limited to data privacy laws. Prohibited uses of the Service include, but are not limited to: 
            engaging in any illegal, harmful, or malicious activities; introducing any Malicious Code into the Service; 
            attempting to reverse engineer, decompile, disassemble, or otherwise interfere with the Service or its source 
            code; and using the Service to infringe upon the intellectual property rights of others.
          </p>
          <p>
            Users are solely responsible for the accuracy, quality, and legality of all User Data inputted into the 
            Aani Service. Given that the AI agents rely on this input data to function, the User's responsibility 
            for its accuracy is paramount. Users are also prohibited from using the Service for competitive benchmarking 
            or monitoring purposes without obtaining explicit written permission from Aani Labs. The User agrees to 
            indemnify, defend, and hold Aani Labs harmless from and against any claims, damages, losses, liabilities, 
            costs, and expenses (including legal fees) arising out of or in connection with their breach of these 
            responsibilities or their misuse of the Aani Service.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">6. Intellectual Property Rights</h2>
          <p>
            Aani Labs (or its licensors) retains all right, title, and interest in and to the Aani Service, 
            including without limitation all software, algorithms, code, designs, user interfaces, graphics, logos, and 
            any modifications, enhancements, or derivative works thereof, as well as all associated Intellectual Property 
            Rights. This includes, but is not limited to, patents, trademarks, copyrights, and trade secrets related to 
            the Service.
          </p>
          <p>
            Subject to the User's compliance with these Terms and any applicable subscription plan, Aani Labs grants 
            the User a limited, non-exclusive, non-transferable, and non-sublicensable license to access and use the 
            Aani Service solely for their internal business purposes during the Term of this Agreement. This license 
            permits the User to utilize the functionalities of the Aani platform as described in Section 4.
          </p>
          <p>
            The User is explicitly prohibited from undertaking any of the following actions without the prior written 
            consent of Aani Labs: copying, modifying, distributing, selling, leasing, renting, lending, or creating 
            derivative works based on the Aani Service or any portion thereof. Users are also prohibited from reverse 
            engineering, decompiling, disassembling, or attempting to extract the source code of the Aani Service, 
            except to the extent expressly permitted by applicable law. Furthermore, Users shall not remove, alter, or 
            obscure any copyright notices, trademarks, or other proprietary markings displayed within the Service.
          </p>
          <p>
            The User retains ownership of all User Data inputted into the Aani Service. However, the User grants 
            Aani Labs a non-exclusive, worldwide, royalty-free license to access, use, process, copy, distribute, 
            perform, and display the User Data solely for the purpose of providing the Aani Service to the User and 
            improving the Service's functionality, including training and enhancing the AI models. This license shall 
            also permit Aani Labs to generate anonymized and aggregated data derived from User Data for its business 
            purposes, provided that such data does not identify the User or any individual.
          </p>
          <p>
            Regarding intellectual property generated by the AI agents, Aani Labs retains ownership of the underlying 
            AI models and algorithms that power the Service. The output generated by the AI agents for the User's specific 
            use is provided under the terms of the limited license granted herein and is intended for the User's internal 
            business purposes. However, Users acknowledge that the output may be subject to disclaimers regarding accuracy 
            and that the ownership of any intellectual property rights in the input data used to train the AI models 
            remains with the respective owners.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">7. Data Privacy and Security</h2>
          <p>
            Aani Labs is committed to safeguarding the privacy and security of User Data and adheres to applicable 
            data protection laws, including the UK General Data Protection Regulation (GDPR) and the Data Protection 
            Act 2018. Aani Labs implements reasonable technical and organizational measures designed to ensure the 
            security, confidentiality, integrity, and availability of User Data, protecting it against unauthorized 
            access, use, disclosure, alteration, or destruction. These measures include encryption, access controls, 
            and regular security assessments.
          </p>
          <p>
            The processing of personal data by Aani Labs on behalf of the User is governed by a separate Data 
            Processing Agreement (DPA). By agreeing to these Terms of Service, the User also agrees to the terms and 
            conditions of the DPA, which outlines the specific obligations and responsibilities of both parties 
            concerning the processing of personal data in accordance with the UK GDPR. The DPA details the scope and 
            purpose of the data processing, the types of personal data processed, the security measures implemented, 
            and the procedures for handling data subject requests and data breaches.
          </p>
          <p>
            Further details regarding the collection, use, storage, and processing of personal data by Aani Labs 
            are provided in the Aani Labs Privacy Policy, which is accessible on the Aani website and is hereby 
            incorporated by reference into these Terms. Users are responsible for ensuring that the personal data they 
            input into the Aani Service is collected and processed lawfully and in compliance with all applicable 
            data protection laws. In the event of a data breach affecting User Data, Aani Labs will comply with the 
            notification procedures outlined in the DPA and applicable data protection laws.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">8. Limitations of Liability</h2>
          <p>
            To the maximum extent permitted by applicable law, Aani Labs shall not be liable for any losses, damages, 
            or liabilities of any kind arising out of or in connection with any inaccuracies, errors, or omissions in 
            the information provided by the AI agents (hallucinations). Users acknowledge and agree that the AI 
            technology underlying the Aani Service is inherently limited and that the generation of inaccurate 
            information is a known risk associated with such technology.
          </p>
          <p>
            Similarly, to the maximum extent permitted by applicable law, Aani Labs shall not be liable for any 
            losses, damages, or liabilities resulting from bugs, errors, interruptions, or malfunctions in the software 
            code or the Aani Service itself. While Aani Labs takes reasonable measures to ensure the stability and 
            functionality of the Service, Users understand that software systems are complex and may contain unforeseen 
            issues.
          </p>
          <p>
            In no event shall Aani Labs be liable for any indirect, consequential, incidental, special, punitive, 
            or exemplary damages arising out of or in any way connected with the use or inability to use the Aani 
            Service, including but not limited to loss of profits, loss of business, loss of contracts, loss of revenue, 
            loss of anticipated savings, loss of goodwill, or loss of data, even if Aani Labs has been advised of 
            the possibility of such damages.
          </p>
          <p>
            Aani Labs' total aggregate liability arising under or in connection with this Agreement, whether in 
            contract, tort (including negligence), breach of statutory duty, or otherwise, shall in no event exceed 
            the total Fees paid by the User to Aani Labs in the twelve (12) months immediately preceding the event 
            giving rise to the claim.
          </p>
          <p>
            Notwithstanding the foregoing, nothing in these Terms shall limit or exclude Aani Labs' liability for: 
            (i) death or personal injury caused by its negligence; (ii) fraud or fraudulent misrepresentation; or 
            (iii) any other liability that cannot be excluded or limited by applicable law in the United Kingdom.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">9. Disclaimers</h2>
          <p>
            The Aani Service utilizes artificial intelligence, a complex and evolving technology. Users acknowledge 
            and agree that the AI agents may generate inaccurate, incomplete, or misleading information (hallucinations), 
            and Aani Labs provides no guarantee as to the accuracy, reliability, or completeness of the AI-generated 
            output. Users are advised to exercise caution and critical judgment when interpreting and utilizing the 
            information provided by the AI agents.
          </p>
          <p>
            The Aani Service and its underlying software may contain bugs, errors, or other defects. Aani Labs 
            does not warrant that the Service will be uninterrupted or error-free, or that all defects will be corrected. 
            The Service is provided on an "as is" and "as available" basis, without any representations or warranties of 
            any kind, either express or implied, including but not limited to warranties of merchantability, fitness for 
            a particular purpose, satisfactory quality, title, non-infringement, or any warranties arising out of course 
            of dealing or usage of trade, all of which are hereby disclaimed to the fullest extent permitted by law.
          </p>
          <p>
            Users are strongly encouraged to independently verify any critical information obtained through the Aani 
            Service before making decisions or taking any action based upon it. The Aani Service is intended to 
            provide assistance and automation for certain business tasks but should not be relied upon as a sole source 
            of truth or factual information.
          </p>
          <p>
            Users are explicitly advised that the Aani Service is not intended to provide professional advice of any 
            kind, including but not limited to medical, legal, financial, or other specialized advice. Users should 
            consult with qualified professionals for any such advice.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">10. Payment Terms</h2>
          <p>
            The Fees for accessing and using the Aani Service are determined by the User's chosen subscription plan, 
            the details of which are available on the Aani website or within the Service. Aani Labs offers various 
            subscription plans with different features and pricing structures.
          </p>
          <p>
            Fees are typically billed on a monthly or annual basis, depending on the selected plan, and are payable in 
            advance. Accepted methods of payment include credit card and other payment methods as specified by Aani 
            Labs from time to time. The User agrees to provide accurate and up-to-date payment information and authorizes 
            Aani Labs to charge the applicable Fees to the provided payment method on the designated billing cycle. 
            All Fees are exclusive of applicable taxes, such as Value Added Tax (VAT), which will be added to the invoice 
            where applicable.
          </p>
          <p>
            Invoices will be generated and made available to the User electronically. Failure to make timely payments 
            may result in the accrual of interest on the overdue amount at a rate compliant with the Late Payment of 
            Commercial Debts (Interest) Act 1998, as well as the suspension or termination of the User's access to the 
            Aani Service.
          </p>
          <p>
            Unless otherwise specified in the subscription plan, subscriptions will automatically renew for the same 
            period as the initial term unless the User provides written notice of cancellation within the timeframe 
            specified in the plan. Aani Labs reserves the right to increase the Fees for the Service upon providing 
            the User with reasonable prior notice. The refund policy, if any, will be as stated on the Aani website 
            or in a separate agreement with the User.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">11. Term and Termination</h2>
          <p>
            This Agreement shall commence on the Effective Date and shall continue for the initial term specified in 
            the User's subscription plan. Unless terminated earlier in accordance with this Section, the Agreement will 
            automatically renew for successive periods of the same duration as the initial term, subject to the 
            then-current Fees and terms.
          </p>
          <p>
            Either party may terminate this Agreement for a material breach by the other party, provided that the 
            breaching party fails to cure such breach within thirty (30) days after receiving written notice of the 
            breach. Aani Labs may terminate this Agreement immediately upon written notice if the User fails to 
            pay any Fees when due. Either party may also terminate this Agreement if the other party becomes insolvent, 
            enters into bankruptcy, or undergoes any similar insolvency proceedings. Aani Labs reserves the right to 
            terminate this Agreement for convenience by providing the User with reasonable prior written notice. The User 
            may terminate their subscription in accordance with the cancellation terms specified in their subscription 
            plan.
          </p>
          <p>
            Upon termination of this Agreement for any reason, the User's right to access and use the Aani Service 
            shall immediately cease. The User shall be obligated to pay any outstanding Fees for the period up to the 
            date of termination. It is the User's responsibility to export any User Data from the Aani Service prior 
            to the effective date of termination. Aani Labs may retain User Data for a reasonable period following 
            termination in accordance with its data retention policies and applicable law, after which it will be 
            securely deleted.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">12. Modifications to Terms</h2>
          <p>
            Aani Labs reserves the right to modify these Terms of Service at any time. Aani Labs will endeavor 
            to provide reasonable notice of any material changes to these Terms, which may be done by posting the 
            updated Terms on the Aani website or by sending an email to the User's registered email address. The 
            date of the latest revision will be indicated at the top of this document.
          </p>
          <p>
            Any modifications to these Terms will become effective on the date they are posted on the Aani website 
            or as otherwise specified in the notification. The User's continued access to or use of the Aani Service 
            after the effective date of any such modifications shall constitute their acceptance of the revised Terms. 
            If the User does not agree to the modified Terms, they should cease using the Aani Service and may 
            terminate their Account in accordance with Section 11.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">13. Governing Law and Jurisdiction</h2>
          <p>
            This Agreement and any dispute or claim arising out of or in connection with it or its subject matter or 
            formation (including non-contractual disputes or claims) shall be governed by and construed in accordance 
            with the laws of England and Wales.
          </p>
          <p>
            Each party irrevocably agrees that the courts of England and Wales shall have exclusive jurisdiction to 
            settle any dispute or claim arising out of or in connection with this Agreement or its subject matter or 
            formation (including non-contractual disputes or claims).
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">14. Promotional Rights and Case Studies</h2>
          <p>
            By using the Aani Service, the User grants Aani Labs the right to use the User's logo, brand name, 
            and details of the User's usage of the Service for Aani Labs' own promotional purposes. This includes, 
            but is not limited to, featuring the User's logo and use-case details on the Aani website as a case study, 
            in marketing materials, presentations, and other promotional content. Aani Labs agrees to use such materials 
            in a professional manner that positively represents the User's brand.
          </p>
          <p>
            If a User wishes to restrict or modify how their logo or brand name is used for promotional purposes, they must 
            submit such a request in writing to Aani Labs. While Aani Labs will make reasonable efforts to accommodate 
            such requests, it reserves the right to maintain existing promotional materials that include the User's information. 
            This promotional right survives the termination of this Agreement.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">15. Entire Agreement</h2>
          <p>
            These Terms of Service, together with the Aani Labs Privacy Policy, the Data Processing Agreement (if 
            applicable), and any other documents expressly incorporated by reference herein, constitute the entire 
            agreement between the User and Aani Labs with respect to the Aani Service and supersede all prior 
            or contemporaneous communications, agreements, and understandings, whether oral or written, relating to 
            the subject matter hereof.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">16. Contact Information</h2>
          <p>
            If you have any questions, concerns, or requests regarding these Terms of Service or the Aani Service, 
            please contact Aani Labs at: <a href="mailto:tom@useAani.com" className="text-violet-600 hover:text-violet-700">tom@useAani.com</a>.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
