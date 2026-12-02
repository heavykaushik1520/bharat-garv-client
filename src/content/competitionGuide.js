import { normalizeContentLanguage } from '../constants/languages'

/** Bump when Rules text changes so students must re-acknowledge. */
export const GUIDE_ACK_VERSION = 4

const GUIDE_BY_LANGUAGE = {
  en: {
    page: {
      heroEyebrow: 'Before you begin',
      heroTitle: 'Competition rules',
      heroBody:
        'Please read the competition rules carefully. You must confirm that you understand them before starting the exam.',
      languageLabel: 'Read in',
      languageHint: 'Quiz content uses the language chosen at signup.',
      ackLabelPrefix: 'I have read the',
      ackRules: 'Rules',
      ackLabelSuffix: ', and I understand them before joining the competition.',
      backToCompetition: 'Back to competition',
      continueLabel: 'Continue to exam',
      confirmContinueLabel: 'Confirm & continue to exam',
    },
    rules: {
      eyebrow: 'Rules & Regulations',
      title: 'Rules for Ancient Wonders of Mumbai Competition',
      intro:
        'Please read every rule carefully before you join. By participating, you agree to follow these rules.',
      items: [
        'The competition is open to students studying in standards 5 to 9.',
        'The learning videos and competition are available in English, Hindi and Marathi. Quiz content is shown in the language chosen at signup. Indian Sign Language (ISL)-supported versions of the learning videos are also available to enable people with hearing impairment to participate.',
        'The competition comprises 6 audio-visual learning videos and 60 questions based on the learning content.',
        'Participants are advised to watch all the learning videos before attempting the competition.',
        'The competition will be conducted online through the official Bharat Garv website within the specified competition period.',
        'Each student is allowed to participate only once. Multiple or duplicate attempts may lead to disqualification.',
        'Participants must provide correct and complete information during registration. Details should be checked carefully before submission.',
        'Students are expected to attempt the competition independently. Use of unfair means, unauthorised assistance or any form of malpractice may result in disqualification.',
        'Participants are responsible for having a suitable device and a stable internet connection while accessing the learning content and attempting the competition.',
        'Certificates will be issued as per the competition guidelines. Participants should ensure that the name and other details entered during registration are accurate.',
        'The organisers reserve the right to disqualify any participant found violating the competition rules or providing false information.',
        'The organisers reserve the right to modify, postpone or cancel the competition or make changes to the rules, if required due to unforeseen circumstances.',
        'The organisers reserve the right to use competition-related photographs, videos and participation data for documentation, communication and promotional purposes, subject to applicable guidelines.',
        'The decision of the organisers regarding participation, evaluation, results, rankings, certificates, disqualification and all other competition-related matters shall be final and binding.',
        'Participation in the competition constitutes acceptance of these Rules & Regulations.',
      ],
    },
    faqs: {
      eyebrow: 'FAQ',
      title: 'Frequently Asked Questions',
      intro:
        'Quick answers about eligibility, format, languages, certificates and technical support.',
      items: [
        {
          question: 'Who can participate in the Ancient Wonders of Mumbai Competition?',
          answer: 'Students studying in standards 5 to 9 can participate.',
        },
        {
          question: 'Is participation free?',
          answer: 'Yes. Participation in the competition is free.',
        },
        {
          question: 'Is the competition conducted online?',
          answer: 'Yes. The competition will be conducted entirely online.',
        },
        {
          question: 'What is the format of the competition?',
          answer:
            'Students will first explore the heritage learning content through engaging videos and then put their knowledge to the test in an online multiple-choice quiz. Each question will have four options, with only one correct answer to select.',
        },
        {
          question: 'Do I need to study anything before participating?',
          answer:
            'No. The required learning content will be provided as part of the programme and the competition will be based on this content.',
        },
        {
          question: 'How many learning videos are part of the competition?',
          answer:
            'The competition includes 6 audio-visual learning videos covering Mumbai’s heritage.',
        },
        {
          question: 'Can I watch the learning videos more than once?',
          answer:
            'Yes. Students can watch the videos more than once before starting the quiz.',
        },
        {
          question: 'How many questions are there in the competition?',
          answer: 'The quiz consists of 60 questions based on the learning content.',
        },
        {
          question: 'Where can I select the language for the quiz?',
          answer:
            'You can choose your preferred quiz language on the sign-up page while registering for the competition.',
        },
        {
          question: 'In which languages is the competition available?',
          answer:
            'Quiz questions and answers are available in English, Hindi and Marathi. Your quiz language is the one chosen at signup. ISL-supported versions of the learning videos are also available for people with hearing impairment.',
        },
        {
          question: 'Will I receive a certificate?',
          answer:
            'Yes. Once you complete all sections of the competition, an official and personalised Certificate of Participation will be automatically emailed to your registered email address.',
        },
        {
          question: 'What devices can I use to participate?',
          answer:
            'The competition can be accessed using a compatible computer, laptop, tablet or mobile device.',
        },
        {
          question: 'Is there a time limit for completing the quiz?',
          answer:
            'No, there is no time limit for completing the quiz. However, the sooner students complete it, the better their school’s chances of winning.',
        },
        {
          question: 'My school is not listed. How can I participate?',
          answer:
            'Please ask your school to write to us so that we can enable your participation in the competition.',
        },
      ],
      contactNote: {
        before: 'Have any questions? Feel free to write to us at ',
        email: 'info@bharatgarv.com',
        after: ' – ',
        contactCta: 'Bharat Garv Contact Us',
      },
    },
  },

  hi: {
    page: {
      heroEyebrow: 'शुरू करने से पहले',
      heroTitle: 'प्रतियोगिता के नियम',
      heroBody:
        'कृपया प्रतियोगिता के नियम ध्यान से पढ़ें। परीक्षा शुरू करने से पहले आपको इन्हें समझना और पुष्टि करना आवश्यक है।',
      languageLabel: 'भाषा चुनें',
      languageHint: 'क्विज़ सामग्री साइनअप के समय चुनी गई भाषा में दिखेगी।',
      ackLabelPrefix: 'मैंने',
      ackRules: 'नियम',
      ackLabelSuffix: ' पढ़ लिए हैं, और प्रतियोगिता में शामिल होने से पहले मैं इन्हें समझता/समझती हूँ।',
      backToCompetition: 'प्रतियोगिता पर वापस जाएँ',
      continueLabel: 'परीक्षा के लिए आगे बढ़ें',
      confirmContinueLabel: 'पुष्टि करें और परीक्षा शुरू करें',
    },
    rules: {
      eyebrow: 'नियम और विनियम',
      title: 'एन्शेंट वंडर्स ऑफ मुंबई प्रतियोगिता के नियम',
      intro:
        'भाग लेने से पहले प्रत्येक नियम ध्यान से पढ़ें। भाग लेकर आप इन नियमों का पालन करने के लिए सहमत होते हैं।',
      items: [
        'यह प्रतियोगिता कक्षा 5 से 9 तक पढ़ने वाले विद्यार्थियों के लिए खुली है।',
        'शिक्षण वीडियो और प्रतियोगिता अंग्रेज़ी, हिंदी और मराठी में उपलब्ध हैं। क्विज़ सामग्री साइनअप के समय चुनी गई भाषा में दिखाई देती है। श्रवण बाधित व्यक्तियों के लिए भारतीय सांकेतिक भाषा (ISL) समर्थित शिक्षण वीडियो भी उपलब्ध हैं।',
        'प्रतियोगिता में 6 ऑडियो-विज़ुअल शिक्षण वीडियो और शिक्षण सामग्री पर आधारित 60 प्रश्न शामिल हैं।',
        'प्रतिभागियों को सलाह दी जाती है कि वे प्रतियोगिता शुरू करने से पहले सभी शिक्षण वीडियो देखें।',
        'प्रतियोगिता निर्धारित अवधि में आधिकारिक भारत गर्व वेबसाइट के माध्यम से ऑनलाइन आयोजित की जाएगी।',
        'प्रत्येक विद्यार्थी केवल एक बार भाग ले सकता है। कई या डुप्लिकेट प्रयासों पर अयोग्यता हो सकती है।',
        'पंजीकरण के दौरान प्रतिभागियों को सही और पूर्ण जानकारी देनी होगी। जमा करने से पहले विवरण ध्यान से जाँचें।',
        'विद्यार्थियों से अपेक्षा है कि वे प्रतियोगिता स्वयं हल करें। अनुचित साधन, अनधिकृत सहायता या किसी भी प्रकार के कदाचार पर अयोग्यता हो सकती है।',
        'शिक्षण सामग्री देखने और प्रतियोगिता में भाग लेने के लिए उपयुक्त डिवाइस तथा स्थिर इंटरनेट कनेक्शन सुनिश्चित करना प्रतिभागी की जिम्मेदारी है।',
        'प्रमाणपत्र प्रतियोगिता दिशानिर्देशों के अनुसार जारी किए जाएँगे। प्रतिभागियों को सुनिश्चित करना चाहिए कि पंजीकरण में दर्ज नाम और अन्य विवरण सही हों।',
        'प्रतियोगिता नियमों का उल्लंघन करने या गलत जानकारी देने वाले किसी भी प्रतिभागी को अयोग्य ठहराने का अधिकार आयोजकों के पास सुरक्षित है।',
        'अनपेक्षित परिस्थितियों में प्रतियोगिता में बदलाव, स्थगन या रद्द करने अथवा नियमों में परिवर्तन करने का अधिकार आयोजकों के पास सुरक्षित है।',
        'लागू दिशानिर्देशों के अधीन, प्रतियोगिता से जुड़े फ़ोटो, वीडियो और भागीदारी डेटा का उपयोग दस्तावेज़ीकरण, संचार और प्रचार के लिए करने का अधिकार आयोजकों के पास सुरक्षित है।',
        'भागीदारी, मूल्यांकन, परिणाम, रैंकिंग, प्रमाणपत्र, अयोग्यता और अन्य सभी प्रतियोगिता-संबंधी मामलों पर आयोजकों का निर्णय अंतिम और बाध्यकारी होगा।',
        'प्रतियोगिता में भाग लेना इन नियमों और विनियमों की स्वीकृति माना जाएगा।',
      ],
    },
    faqs: {
      eyebrow: 'FAQ',
      title: 'अक्सर पूछे जाने वाले प्रश्न',
      intro:
        'पात्रता, प्रारूप, भाषाएँ, प्रमाणपत्र और तकनीकी सहायता से जुड़े संक्षिप्त उत्तर।',
      items: [
        {
          question: 'एन्शेंट वंडर्स ऑफ मुंबई प्रतियोगिता में कौन भाग ले सकता है?',
          answer: 'कक्षा 5 से 9 तक पढ़ने वाले विद्यार्थी भाग ले सकते हैं।',
        },
        {
          question: 'क्या भागीदारी निःशुल्क है?',
          answer: 'हाँ। प्रतियोगिता में भागीदारी निःशुल्क है।',
        },
        {
          question: 'क्या प्रतियोगिता ऑनलाइन आयोजित होती है?',
          answer: 'हाँ। प्रतियोगिता पूरी तरह ऑनलाइन आयोजित की जाएगी।',
        },
        {
          question: 'प्रतियोगिता का प्रारूप क्या है?',
          answer:
            'विद्यार्थी पहले रोचक वीडियो के माध्यम से विरासत से जुड़ी शैक्षणिक सामग्री जानेंगे। इसके बाद, इसी जानकारी पर आधारित ऑनलाइन बहु विकल्पीय प्रश्नोत्तरी में भाग लेंगे। प्रत्येक प्रश्न के चार विकल्प होंगे, जिनमें से एक सही विकल्प चुनना होगा।',
        },
        {
          question: 'भाग लेने से पहले क्या मुझे कुछ अलग से पढ़ना होगा?',
          answer:
            'नहीं। आवश्यक शिक्षण सामग्री कार्यक्रम का हिस्सा होगी और प्रतियोगिता इसी सामग्री पर आधारित होगी।',
        },
        {
          question: 'प्रतियोगिता में कितने शिक्षण वीडियो हैं?',
          answer:
            'प्रतियोगिता में मुंबई की विरासत पर आधारित 6 ऑडियो-विज़ुअल शिक्षण वीडियो शामिल हैं।',
        },
        {
          question: 'क्या मैं शिक्षण वीडियो एक से अधिक बार देख सकता/सकती हूँ?',
          answer:
            'हाँ। प्रश्नोत्तरी शुरू करने से पहले विद्यार्थी इन वीडियो को एक से अधिक बार देख सकेंगे।',
        },
        {
          question: 'प्रतियोगिता में कितने प्रश्न हैं?',
          answer: 'प्रश्नोत्तरी में शैक्षणिक सामग्री पर आधारित कुल 60 प्रश्न होंगे।',
        },
        {
          question: 'प्रश्नोत्तरी के लिए भाषा कहाँ चुन सकते हैं?',
          answer:
            'प्रतियोगिता के लिए पंजीकरण करते समय आप साइन-अप पेज पर अपनी पसंद की प्रश्नोत्तरी भाषा चुन सकते हैं।',
        },
        {
          question: 'प्रतियोगिता किन भाषाओं में उपलब्ध है?',
          answer:
            'क्विज़ प्रश्न और उत्तर अंग्रेज़ी, हिंदी और मराठी में उपलब्ध हैं। क्विज़ भाषा वही होती है जो साइनअप के समय चुनी गई हो। श्रवण बाधित व्यक्तियों के लिए ISL-समर्थित शिक्षण वीडियो भी उपलब्ध हैं।',
        },
        {
          question: 'क्या मुझे प्रमाणपत्र मिलेगा?',
          answer:
            'हाँ। प्रतियोगिता के सभी अनुभाग पूरे करने के बाद, आपका आधिकारिक और व्यक्तिगत सहभागिता प्रमाणपत्र आपके पंजीकृत ईमेल पते पर अपने आप भेज दिया जाएगा।',
        },
        {
          question: 'भाग लेने के लिए मैं किन डिवाइसों का उपयोग कर सकता/सकती हूँ?',
          answer:
            'प्रतियोगिता को संगत कंप्यूटर, लैपटॉप, टैबलेट या मोबाइल डिवाइस पर एक्सेस किया जा सकता है।',
        },
        {
          question: 'क्या प्रश्नोत्तरी पूरी करने के लिए कोई समय सीमा है?',
          answer:
            'नहीं। प्रश्नोत्तरी पूरी करने के लिए कोई समय सीमा नहीं है। हालांकि, विद्यार्थी जितनी जल्दी प्रश्नोत्तरी पूरी करेंगे, उनके स्कूल के जीतने की संभावना उतनी ही अधिक होगी।',
        },
        {
          question: 'मेरे स्कूल का नाम सूची में नहीं है। मैं प्रतियोगिता में कैसे भाग ले सकता/सकती हूँ?',
          answer:
            'कृपया अपने स्कूल से हमसे संपर्क करने का अनुरोध करें, ताकि हम प्रतियोगिता में आपकी भागीदारी सुनिश्चित कर सकें।',
        },
      ],
      contactNote: {
        before: 'क्या आपका कोई सवाल है? बेझिझक ',
        email: 'info@bharatgarv.com',
        after: ' पर हमसे संपर्क करें।',
        contactCta: null,
      },
    },
  },

  mr: {
    page: {
      heroEyebrow: 'सुरू करण्यापूर्वी',
      heroTitle: 'स्पर्धेचे नियम',
      heroBody:
        'कृपया स्पर्धेचे नियम काळजीपूर्वक वाचा. परीक्षा सुरू करण्यापूर्वी तुम्ही ते समजून घेतले आहेत याची पुष्टी करणे आवश्यक आहे.',
      languageLabel: 'भाषा निवडा',
      languageHint: 'क्विझ सामग्री साइनअपवेळी निवडलेल्या भाषेत दिसेल.',
      ackLabelPrefix: 'मी',
      ackRules: 'नियम',
      ackLabelSuffix: ' वाचले आहेत आणि स्पर्धेत सामील होण्यापूर्वी मी ते समजून घेतले आहेत.',
      backToCompetition: 'स्पर्धेकडे परत जा',
      continueLabel: 'परीक्षेसाठी पुढे जा',
      confirmContinueLabel: 'पुष्टी करा आणि परीक्षा सुरू करा',
    },
    rules: {
      eyebrow: 'नियम व अटी',
      title: 'अॅन्शंट वंडर्स ऑफ मुंबई स्पर्धेचे नियम',
      intro:
        'सहभागापूर्वी प्रत्येक नियम काळजीपूर्वक वाचा. सहभागी होऊन तुम्ही या नियमांचे पालन करण्यास सहमत होता.',
      items: [
        'ही स्पर्धा इयत्ता ५ ते ९ मध्ये शिकणाऱ्या विद्यार्थ्यांसाठी खुली आहे.',
        'शिक्षण व्हिडिओ आणि स्पर्धा इंग्रजी, हिंदी आणि मराठीत उपलब्ध आहेत. क्विझ सामग्री साइनअपवेळी निवडलेल्या भाषेत दाखवली जाते. श्रवणबाधित व्यक्तींसाठी भारतीय सांकेतिक भाषा (ISL) समर्थित शिक्षण व्हिडिओ देखील उपलब्ध आहेत.',
        'स्पर्धेत ६ ऑडिओ-व्हिज्युअल शिक्षण व्हिडिओ आणि शिक्षण साहित्यावर आधारित ६० प्रश्न आहेत.',
        'स्पर्धा सुरू करण्यापूर्वी सर्व शिक्षण व्हिडिओ पाहण्याचा सल्ला सहभागींना दिला जातो.',
        'स्पर्धा निर्धारित कालावधीत अधिकृत भारत गर्व वेबसाइटद्वारे ऑनलाइन आयोजित केली जाईल.',
        'प्रत्येक विद्यार्थ्याला फक्त एकदाच सहभागी होता येईल. अनेक किंवा डुप्लिकेट प्रयत्नांमुळे अपात्रता होऊ शकते.',
        'नोंदणी दरम्यान सहभागींनी योग्य आणि पूर्ण माहिती देणे आवश्यक आहे. सबमिट करण्यापूर्वी तपशील काळजीपूर्वक तपासा.',
        'विद्यार्थ्यांनी स्पर्धा स्वतंत्रपणे सोडवणे अपेक्षित आहे. अनुचित मार्ग, अनधिकृत मदत किंवा कोणत्याही प्रकारच्या गैरव्यवहारामुळे अपात्रता होऊ शकते.',
        'शिक्षण साहित्य पाहताना आणि स्पर्धेत सहभागी होताना योग्य उपकरण व स्थिर इंटरनेट कनेक्शन सुनिश्चित करण्याची जबाबदारी सहभागीची आहे.',
        'प्रमाणपत्रे स्पर्धा मार्गदर्शक तत्त्वांनुसार जारी केली जातील. नोंदणीदरम्यान दिलेले नाव व इतर तपशील अचूक असल्याची खात्री सहभागींनी करावी.',
        'स्पर्धा नियमांचे उल्लंघन करणाऱ्या किंवा खोटी माहिती देणाऱ्या कोणत्याही सहभागीला अपात्र ठरवण्याचा अधिकार आयोजकांकडे सुरक्षित आहे.',
        'अनपेक्षित परिस्थितीत स्पर्धा बदलणे, स्थगित करणे किंवा रद्द करणे अथवा नियमांत बदल करण्याचा अधिकार आयोजकांकडे सुरक्षित आहे.',
        'लागू मार्गदर्शक तत्त्वांच्या अधीन राहून, स्पर्धेशी संबंधित छायाचित्रे, व्हिडिओ आणि सहभाग डेटा दस्तऐवजीकरण, संवाद आणि प्रचारासाठी वापरण्याचा अधिकार आयोजकांकडे सुरक्षित आहे.',
        'सहभाग, मूल्यमापन, निकाल, रँकिंग, प्रमाणपत्रे, अपात्रता आणि इतर सर्व स्पर्धा-संबंधित बाबींबाबत आयोजकांचा निर्णय अंतिम व बंधनकारक असेल.',
        'स्पर्धेत सहभागी होणे म्हणजे या नियम व अटी स्वीकारणे होय.',
      ],
    },
    faqs: {
      eyebrow: 'FAQ',
      title: 'नेहमी विचारले जाणारे प्रश्न',
      intro:
        'पात्रता, स्वरूप, भाषा, प्रमाणपत्रे आणि तांत्रिक सहाय्याबाबतचे थोडक्यात उत्तरे.',
      items: [
        {
          question: 'अॅन्शंट वंडर्स ऑफ मुंबई स्पर्धेत कोण सहभागी होऊ शकते?',
          answer: 'इयत्ता ५ ते ९ मध्ये शिकणारे विद्यार्थी सहभागी होऊ शकतात.',
        },
        {
          question: 'सहभाग मोफत आहे का?',
          answer: 'होय. स्पर्धेतील सहभाग मोफत आहे.',
        },
        {
          question: 'स्पर्धा ऑनलाइन आयोजित होते का?',
          answer: 'होय. स्पर्धा पूर्णपणे ऑनलाइन आयोजित केली जाईल.',
        },
        {
          question: 'स्पर्धेचे स्वरूप काय आहे?',
          answer:
            'विद्यार्थी प्रथम रंजक व्हिडिओंच्या माध्यमातून वारशाविषयीची शैक्षणिक सामग्री जाणून घेतील. त्यानंतर, या माहितीवर आधारित ऑनलाइन बहुपर्यायी प्रश्नमंजुषा स्पर्धेत सहभागी होतील. प्रत्येक प्रश्नासाठी चार पर्याय दिले जातील, त्यापैकी एक योग्य पर्याय निवडायचा असेल.',
        },
        {
          question: 'सहभागापूर्वी मला वेगळे काही शिकणे आवश्यक आहे का?',
          answer:
            'नाही. आवश्यक शिक्षण साहित्य कार्यक्रमाचा भाग असेल आणि स्पर्धा याच साहित्यावर आधारित असेल.',
        },
        {
          question: 'स्पर्धेत किती शिक्षण व्हिडिओ आहेत?',
          answer:
            'स्पर्धेत मुंबईच्या वारशावर आधारित ६ ऑडिओ-व्हिज्युअल शिक्षण व्हिडिओ आहेत.',
        },
        {
          question: 'मी शिक्षण व्हिडिओ एकापेक्षा जास्त वेळा पाहू शकतो/शकते का?',
          answer:
            'होय. प्रश्नमंजुषा सुरू करण्यापूर्वी विद्यार्थी हे व्हिडिओ एकापेक्षा जास्त वेळा पाहू शकतील.',
        },
        {
          question: 'स्पर्धेत किती प्रश्न आहेत?',
          answer: 'प्रश्नमंजुषेत शैक्षणिक सामग्रीवर आधारित एकूण ६० प्रश्न असतील.',
        },
        {
          question: 'प्रश्नमंजुषेसाठी भाषा कुठे निवडता येईल?',
          answer:
            'स्पर्धेसाठी नोंदणी करताना साइन-अप पेजवर तुम्हाला प्रश्नमंजुषेची आवडती भाषा निवडता येईल.',
        },
        {
          question: 'स्पर्धा कोणत्या भाषांमध्ये उपलब्ध आहे?',
          answer:
            'क्विझ प्रश्न आणि उत्तरे इंग्रजी, हिंदी आणि मराठीत उपलब्ध आहेत. क्विझ भाषा ही साइनअपवेळी निवडलेली भाषा असते. श्रवणबाधित व्यक्तींसाठी ISL-समर्थित शिक्षण व्हिडिओ देखील उपलब्ध आहेत.',
        },
        {
          question: 'मला प्रमाणपत्र मिळेल का?',
          answer:
            'होय. स्पर्धेचे सर्व विभाग पूर्ण केल्यानंतर, अधिकृत आणि तुमच्या नावासह असलेले सहभाग प्रमाणपत्र तुमच्या नोंदणीकृत ईमेल पत्त्यावर आपोआप पाठवले जाईल.',
        },
        {
          question: 'सहभागासाठी मी कोणती उपकरणे वापरू शकतो/शकते?',
          answer:
            'स्पर्धा सुसंगत संगणक, लॅपटॉप, टॅब्लेट किंवा मोबाइल उपकरणावर उपलब्ध आहे.',
        },
        {
          question: 'प्रश्नमंजुषा पूर्ण करण्यासाठी वेळेची मर्यादा आहे का?',
          answer:
            'नाही. प्रश्नमंजुषा पूर्ण करण्यासाठी वेळेची कोणतीही मर्यादा नाही. मात्र, विद्यार्थी जितक्या लवकर प्रश्नमंजुषा पूर्ण करतील, तितकी त्यांच्या शाळेची जिंकण्याची शक्यता अधिक असेल.',
        },
        {
          question: 'माझ्या शाळेचे नाव यादीत नाही. मी स्पर्धेत कसा सहभागी होऊ शकतो/शकते?',
          answer:
            'तुमच्या शाळेला आमच्याशी संपर्क साधण्याची विनंती करा, जेणेकरून तुम्हाला स्पर्धेत सहभागी होता येईल.',
        },
      ],
      contactNote: {
        before: 'काही प्रश्न किंवा शंका आहेत? निःसंकोचपणे ',
        email: 'info@bharatgarv.com',
        after: ' या ईमेलवर आमच्याशी संपर्क साधा.',
        contactCta: null,
      },
    },
  },
}

export function getCompetitionGuide(langCode = 'en') {
  const code = normalizeContentLanguage(langCode, 'en')
  return GUIDE_BY_LANGUAGE[code] || GUIDE_BY_LANGUAGE.en
}

/** @deprecated Prefer getCompetitionGuide(lang).rules */
export const COMPETITION_RULES = GUIDE_BY_LANGUAGE.en.rules

/** @deprecated Prefer getCompetitionGuide(lang).faqs */
export const COMPETITION_FAQS = GUIDE_BY_LANGUAGE.en.faqs
