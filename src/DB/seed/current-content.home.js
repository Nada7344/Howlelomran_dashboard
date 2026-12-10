// Home page sections, copied from the visible text of the current static site.
// Field conventions (phase 3 templates must follow these):
//   content  = small label above the heading (eyebrow)
//   title    = heading
//   body     = main text; paragraphs are separated by a blank line
//   items    = cards or list entries (title + optional body)
//   buttons  = call-to-action buttons
// Titles may mark one accent word or phrase with *asterisks*; the template shows it in the accent colour.
// Hero and about image assets are linked in seed code by file name.

export const HOME_PAGE_CONTENT = Object.freeze({
    title: "الرئيسية",
    sections: [
        {
            type: "hero",
            content: "رائدة في قطاع الإنشاءات بمكة",
            title: "نبني *المستقبل* بواسطة كادر هندسى متميز",
            body: "شركة حول العمران للمقاولات — شريكك الموثوق لتحقيق التميز الهندسي. نقدم حلولاً متكاملة للبناء والتشييد بأعلى معايير الجودة.",
            buttons: [
                { label: "اتصل بنا الآن", url: "tel:966544425040", variant: "call" },
                { label: "خدماتنا", url: "#services", variant: "secondary" },
            ],
            items: [
                { title: "الرؤية الهندسية", body: "جودة . أمان . التزام" },
                { title: "دقة التصميم" },
                { title: "معايير السلامة" },
                { title: "كادر هندسى متميز" },
            ],
        },
        {
            type: "about",
            content: "من نحن",
            title: "رؤيتنا *تتجاوز* البناء",
            body: "شركة حول العمران للمقاولات ليست مجرد شركة تنفيذ، بل هي شريك استراتيجي في نهضة المملكة. نؤمن بأن كل طوبة نضعها هي لبنة في مستقبل مشرق.\n\nنجمع بين الإرث العريق للبناء السعودي وأحدث التقنيات العالمية، لضمان منجزات تعانق السماء بجودة لا تضاهى.",
            imageFile: "logo.jpeg",
            imageAlt: "صورة عن الشركة",
            items: [
                { title: "100%", body: "ثقة وأمان" },
                { title: "ترخيص حكومي معتمد" },
                { title: "كادر هندسي مميز ويتمتع بخبرة عالية" },
                { title: "ضمان شامل على الأعمال" },
                { title: "التزام صارم بالمواعيد" },
            ],
        },
        {
            type: "article",
            content: "مقالات ورؤية",
            title: "المقاولات: *صناعة الثقة*",
            body: "لا يُمكن لأي مجتمع أن يزدهر دون أساس متين من البنية التحتية والإنشاءات. فالمقاولات ليست مجرد طين وإنما هي القاطرة التي تحرك عجلة التنمية الاقتصادية والاجتماعية.\n\nفي هذا السياق، تبرز شركة حول العمران للمقاولات كنموذج يحتذى به في السوق السعودي.",
            imageFile: "hero.jpg",
            imageAlt: "السلامة والجودة",
            items: [
                { title: "معايير الثقة والأمان", body: "في حول العمران، الثقة ليست مجرد شعار، بل هي ممارسة يومية. نضمن سلامة منشآتنا عبر استخدام أفضل الخامات، ونجعل راحة عملائنا وأمانهم هما القاعدة التي ننطلق منها." },
                { title: "100%", body: "التزام بالجودة" },
                { title: "شفافية كاملة في التنفيذ" },
                { title: "معايير سلامة عالمية (HSE)" },
                { title: "كوادر هندسية معتمدة" },
                { title: "ضمان ما بعد التسليم" },
            ],
        },
        {
            type: "why",
            content: "لماذا تختارنا؟",
            title: "معايير *الجودة* هي أساسنا",
            body: "في عالم المقاولات، التفاصيل هي التي تصنع الفرق. نحن لا نبني فقط، بل نصنع قيمة مضافة لكل مشروع.",
            imageFile: "sec.jpeg",
            imageAlt: "شعار حول العمران",
            items: [
                { title: "جودة عالمية", body: "خامات ومواصفات لا تقبل المنافسة." },
                { title: "دقة في المواعيد", body: "التزام صارم بجداول الزمنية." },
                { title: "سلامة أولًا", body: "تطبيق صارم لمعايير السلامة." },
                { title: "أسعار تنافسية", body: "قيمة حقيقية مقابل كل ريال." },
            ],
        },
        {
            type: "contact",
            content: "تواصل معنا",
            title: "ابدأ مشروعك *الآن*",
        },
    ],
});
