export interface Review {
  id: string;
  universityId: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  text: string;
}

export const reviews: Review[] = [
  // University of Nairobi
  { id: 'r-uon-1', universityId: 'uon', author: 'Amina K.', role: 'BSc Computer Science graduate', rating: 4.5, date: 'May 2026', text: 'Rigorous programs and a campus right in the heart of the city. The lecturers push you to think independently, and the library resources are excellent.' },
  { id: 'r-uon-2', universityId: 'uon', author: 'Joseph M.', role: 'MBChB student', rating: 4, date: 'Feb 2026', text: 'The medical school is demanding but the hospital exposure at Kenyatta National Hospital is unmatched. Expect long hours, but it prepares you well.' },
  { id: 'r-uon-3', universityId: 'uon', author: 'Wanjiku N.', role: 'BCom graduate', rating: 4.5, date: 'Nov 2025', text: 'Strong alumni network — many recruiters in Nairobi actively seek UoN graduates. Business faculty has great industry connections.' },
  // Makerere University
  { id: 'r-makerere-1', universityId: 'makerere', author: 'Brian O.', role: 'BSc Engineering graduate', rating: 4.5, date: 'Apr 2026', text: 'One of Africa\'s oldest universities and it shows in its reputation. Engineering labs are being upgraded and the academic standard is high.' },
  { id: 'r-makerere-2', universityId: 'makerere', author: 'Sarah N.', role: 'BCom student', rating: 4, date: 'Jan 2026', text: 'Busy campus with lots of student societies. Class sizes can be large, but the quality of teaching makes up for it.' },
  { id: 'r-makerere-3', universityId: 'makerere', author: 'David K.', role: 'MBChB graduate', rating: 4.5, date: 'Aug 2025', text: 'The medical program is among the best in East Africa. Great practical training at Mulago Hospital.' },
  // Strathmore University
  { id: 'r-strathmore-1', universityId: 'strathmore', author: 'Faith W.', role: 'BSc Actuarial Science graduate', rating: 5, date: 'Jun 2026', text: 'The standards are high and the discipline on campus is real. Strathmore opened doors for me in the banking sector immediately after graduation.' },
  { id: 'r-strathmore-2', universityId: 'strathmore', author: 'Peter K.', role: 'BCom student', rating: 4.5, date: 'Mar 2026', text: 'Beautiful campus and strong ethics-based teaching. Fees are on the higher side, but the return on investment is clear.' },
  { id: 'r-strathmore-3', universityId: 'strathmore', author: 'Mercy A.', role: 'BSc IT graduate', rating: 4.5, date: 'Oct 2025', text: 'The IT school is well equipped and the internship placement support is superb. Highly recommend.' },
  // University of Dar es Salaam
  { id: 'r-uds-1', universityId: 'uds', author: 'Grace T.', role: 'BSc Computer Science graduate', rating: 4.5, date: 'May 2026', text: 'A solid research university with a beautiful campus in Dar. The innovation hub is a great place to turn ideas into startups.' },
  { id: 'r-uds-2', universityId: 'uds', author: 'Emmanuel S.', role: 'LLB student', rating: 4, date: 'Jan 2026', text: 'Excellent law faculty with experienced lecturers. Campus life is vibrant with lots of student activities.' },
  { id: 'r-uds-3', universityId: 'uds', author: 'Neema M.', role: 'BSc Engineering graduate', rating: 4, date: 'Sep 2025', text: 'Strong engineering program with good practical exposure. Infrastructure can be strained, but the education is worth it.' },
  // University of Rwanda
  { id: 'r-ur-1', universityId: 'ur', author: 'Claude N.', role: 'BSc IT graduate', rating: 4.5, date: 'Apr 2026', text: 'The university is well organized and the campuses are modern. Lecturers are accessible and the curriculum is aligned with industry needs.' },
  { id: 'r-ur-2', universityId: 'ur', author: 'Diane U.', role: 'BCom student', rating: 4, date: 'Feb 2026', text: 'Affordable quality education with a growing reputation. Kigali campus facilities are very good.' },
  { id: 'r-ur-3', universityId: 'ur', author: 'Eric H.', role: 'BSc Nursing graduate', rating: 4.5, date: 'Jul 2025', text: 'Great health sciences program with strong clinical placements. Rwanda\'s health system is a huge plus for practical training.' },
  // University of Burundi
  { id: 'r-ub-1', universityId: 'ub', author: 'Alain B.', role: 'BSc Economics graduate', rating: 4, date: 'Mar 2026', text: 'The national university carries real weight with employers in Burundi. Teaching is solid, though resources can be limited.' },
  { id: 'r-ub-2', universityId: 'ub', author: 'Chantal I.', role: 'BSc Nursing student', rating: 4, date: 'Dec 2025', text: 'A welcoming campus and dedicated lecturers. The health faculty partners with local hospitals for hands-on experience.' },
  { id: 'r-ub-3', universityId: 'ub', author: 'Pacifique M.', role: 'LLB graduate', rating: 4, date: 'Aug 2025', text: 'Respected law program with experienced faculty. A good foundation for a career in law and public service.' },
  // University of Juba
  { id: 'r-uj-1', universityId: 'uj', author: 'Lina D.', role: 'BSc Public Health graduate', rating: 4, date: 'Apr 2026', text: 'A national institution that is slowly rebuilding. Committed lecturers and a growing campus. Hopeful for the future.' },
  { id: 'r-uj-2', universityId: 'uj', author: 'Simon A.', role: 'BSc Business Administration student', rating: 3.5, date: 'Jan 2026', text: 'The university is central to Juba and offers affordable programs. Facilities are basic but improving.' },
  { id: 'r-uj-3', universityId: 'uj', author: 'Hana E.', role: 'BEd student', rating: 4, date: 'Sep 2025', text: 'Great community feel and supportive staff. The education faculty is particularly dedicated.' },
  // University of Kinshasa
  { id: 'r-ukin-1', universityId: 'ukin', author: 'Patrick K.', role: 'BSc Medicine student', rating: 4, date: 'May 2026', text: 'UNIKIN is the reference university in the DRC. The medical program is demanding with strong clinical training at the university clinics.' },
  { id: 'r-ukin-2', universityId: 'ukin', author: 'Yvette M.', role: 'BSc Economics graduate', rating: 3.5, date: 'Feb 2026', text: 'A historic institution with a strong name. Student life is rich, though infrastructure needs more investment.' },
  { id: 'r-ukin-3', universityId: 'ukin', author: 'Joseph L.', role: 'LLB graduate', rating: 4, date: 'Oct 2025', text: 'The faculty of law is one of the best in Central Africa. Good preparation for the legal profession.' },
  // Addis Ababa University
  { id: 'r-aau-1', universityId: 'aau', author: 'Selam T.', role: 'BSc Computer Science graduate', rating: 4.5, date: 'Jun 2026', text: 'The leading university in Ethiopia with a great academic reputation. Research opportunities are strong, especially in STEM.' },
  { id: 'r-aau-2', universityId: 'aau', author: 'Meron G.', role: 'BA Economics student', rating: 4, date: 'Mar 2026', text: 'Excellent lecturers and a historic main campus. Class sizes are large but the standards are high.' },
  { id: 'r-aau-3', universityId: 'aau', author: 'Yonas B.', role: 'MD graduate', rating: 4.5, date: 'Nov 2025', text: 'The medical school at AAU has trained generations of Ethiopia\'s doctors. Rigorous training with excellent clinical exposure.' },
  // Mogadishu University
  { id: 'r-mu-1', universityId: 'mu', author: 'Abdikadir H.', role: 'BSc Computer Science graduate', rating: 4, date: 'Apr 2026', text: 'A pioneer of higher education in Somalia. The university has modernized a lot and the IT programs are up to date.' },
  { id: 'r-mu-2', universityId: 'mu', author: 'Fartun A.', role: 'BBA student', rating: 4, date: 'Jan 2026', text: 'Respected across the country, with a strong business faculty and good student support. Proud to study here.' },
  { id: 'r-mu-3', universityId: 'mu', author: 'Mohamed A.', role: 'BSc Nursing graduate', rating: 4.5, date: 'Aug 2025', text: 'The health sciences program is producing capable nurses. Great practical training at partner hospitals.' },
  // Kenyatta University
  { id: 'r-ku-1', universityId: 'ku', author: 'Joyce M.', role: 'BSc Nursing graduate', rating: 4.5, date: 'May 2026', text: 'Beautiful green campus and a well-structured nursing program. KU hospital provides excellent practical training.' },
  { id: 'r-ku-2', universityId: 'ku', author: 'Kevin W.', role: 'BSc Computer Science student', rating: 4, date: 'Feb 2026', text: 'Good facilities and supportive lecturers. The education faculty is the best in the country.' },
  { id: 'r-ku-3', universityId: 'ku', author: 'Susan K.', role: 'BEd graduate', rating: 4, date: 'Oct 2025', text: 'KU is the go-to for education degrees. The teaching practice placements are well organized.' },
  // Rwanda Polytechnic
  { id: 'r-rp-1', universityId: 'rp', author: 'Jean de Dieu N.', role: 'Diploma in Software Development graduate', rating: 4, date: 'Jun 2026', text: 'Hands-on training from day one. I got a job in Kigali\'s tech sector within months of graduating.' },
  { id: 'r-rp-2', universityId: 'rp', author: 'Alice M.', role: 'Diploma in Business & Entrepreneurship student', rating: 4, date: 'Mar 2026', text: 'Practical skills-focused learning with strong links to industry. Affordable and worth it.' },
  { id: 'r-rp-3', universityId: 'rp', author: 'Eric T.', role: 'Diploma in Civil Engineering graduate', rating: 4, date: 'Dec 2025', text: 'Great technical workshops and experienced trainers. A smart path into the construction sector.' },
  // JKUAT
  { id: 'r-jkuat-1', universityId: 'jkuat', author: 'Mary W.', role: 'BSc Food Science graduate', rating: 4.5, date: 'May 2026', text: 'JKUAT is a gem for science and agri-tech. The labs are well equipped and the Juja campus is peaceful.' },
  { id: 'r-jkuat-2', universityId: 'jkuat', author: 'Ian O.', role: 'BSc Computer Science student', rating: 4, date: 'Feb 2026', text: 'Strong tech programs with an active innovation culture. PAUSTI brings in great research energy.' },
  { id: 'r-jkuat-3', universityId: 'jkuat', author: 'Grace N.', role: 'BSc Civil Engineering graduate', rating: 4.5, date: 'Sep 2025', text: 'Rigorous engineering program with excellent workshop training. Graduates are highly employable.' },
  // Moi University
  { id: 'r-moi-1', universityId: 'moi', author: 'Kiplangat R.', role: 'MBChB student', rating: 4.5, date: 'Apr 2026', text: 'The school of medicine is outstanding, with practical training at MTRH. A proud tradition of producing top doctors.' },
  { id: 'r-moi-2', universityId: 'moi', author: 'Naomi C.', role: 'BSc Nursing graduate', rating: 4, date: 'Jan 2026', text: 'Well-rounded program with a strong clinical focus. The Eldoret campus is spacious and quiet.' },
  { id: 'r-moi-3', universityId: 'moi', author: 'Victor K.', role: 'BSc Civil Engineering student', rating: 4, date: 'Aug 2025', text: 'Good engineering faculty and solid facilities. Fees are reasonable for a public university.' },
  // Kyambogo University
  { id: 'r-kyambogo-1', universityId: 'kyambogo', author: 'Ritah A.', role: 'BEd graduate', rating: 4, date: 'May 2026', text: 'Kyambogo is the best choice for teacher training in Uganda. The teaching practice placements are very useful.' },
  { id: 'r-kyambogo-2', universityId: 'kyambogo', author: 'Isaac M.', role: 'BSc Engineering student', rating: 3.5, date: 'Feb 2026', text: 'Practical engineering training with good workshops. Class sizes can be big but the trainers are committed.' },
  { id: 'r-kyambogo-3', universityId: 'kyambogo', author: 'Cynthia N.', role: 'BSc Special Needs Education graduate', rating: 4.5, date: 'Oct 2025', text: 'A unique and well-respected special needs program. Kyambogo leads the region in inclusive education.' },
  // Mbarara University of Science and Technology
  { id: 'r-must-1', universityId: 'must', author: 'Daphine A.', role: 'MBChB graduate', rating: 5, date: 'Jun 2026', text: 'MUST\'s medical school is outstanding — small cohorts, personal attention, and superb hospital training in Mbarara.' },
  { id: 'r-must-2', universityId: 'must', author: 'Paul K.', role: 'BSc Computer Science student', rating: 4, date: 'Mar 2026', text: 'The Kihumuro campus is modern and beautiful. Great ICT labs and a growing tech community.' },
  { id: 'r-must-3', universityId: 'must', author: 'Rebecca T.', role: 'BSc Nursing graduate', rating: 4.5, date: 'Nov 2025', text: 'A well-respected health sciences program with strong clinical rotations. Highly recommend for nursing.' },
  // MUHAS
  { id: 'r-muhas-1', universityId: 'muhas', author: 'Zawadi K.', role: 'Doctor of Medicine student', rating: 4.5, date: 'Apr 2026', text: 'Tanzania\'s premier medical school. The connection with Muhimbili National Hospital gives unmatched clinical exposure.' },
  { id: 'r-muhas-2', universityId: 'muhas', author: 'Baraka M.', role: 'BSc Nursing graduate', rating: 4.5, date: 'Jan 2026', text: 'Excellent nursing program with rigorous clinical training. Graduates are highly regarded across the region.' },
  { id: 'r-muhas-3', universityId: 'muhas', author: 'Aisha S.', role: 'Bachelor of Pharmacy student', rating: 4, date: 'Sep 2025', text: 'Strong pharmacy faculty and well-equipped labs. The campus is close to the hospital, which is a big plus.' },
  // Sokoine University of Agriculture
  { id: 'r-sua-1', universityId: 'sua', author: 'Juma H.', role: 'BSc Agriculture graduate', rating: 4.5, date: 'May 2026', text: 'The reference university for agriculture in Tanzania. The demonstration farms make learning practical and real.' },
  { id: 'r-sua-2', universityId: 'sua', author: 'Natalia P.', role: 'Doctor of Veterinary Medicine student', rating: 4.5, date: 'Feb 2026', text: 'Excellent veterinary program with a great teaching clinic. Morogoro is a calm, focused place to study.' },
  { id: 'r-sua-3', universityId: 'sua', author: 'Gift L.', role: 'BSc Forestry graduate', rating: 4, date: 'Aug 2025', text: 'Great natural resources programs with field trips across the region. A top choice for environmental careers.' },
  // SIMAD University
  { id: 'r-simad-1', universityId: 'simad', author: 'Hamza A.', role: 'BSc Computer Science graduate', rating: 4.5, date: 'Jun 2026', text: 'SIMAD is a leading private university in Somalia. Modern IT labs and strong lecturers. Highly recommend.' },
  { id: 'r-simad-2', universityId: 'simad', author: 'Maryan H.', role: 'BBA student', rating: 4, date: 'Mar 2026', text: 'Well-organized programs and a supportive environment. The business faculty has good links with employers.' },
  { id: 'r-simad-3', universityId: 'simad', author: 'Ahmed I.', role: 'Bachelor of Laws graduate', rating: 4, date: 'Dec 2025', text: 'Respected law program with experienced faculty. A great foundation for a legal career in Somalia.' },
  // Hope Africa University
  { id: 'r-hau-1', universityId: 'hau', author: 'Sandrine N.', role: 'Doctor of Medicine student', rating: 4, date: 'Apr 2026', text: 'A caring campus community and a committed medical faculty. Hope Africa is growing fast and the vision is inspiring.' },
  { id: 'r-hau-2', universityId: 'hau', author: 'Dieudonné B.', role: 'BSc Nursing graduate', rating: 4, date: 'Jan 2026', text: 'Strong health sciences program with good clinical placements in Bujumbura. Supportive lecturers.' },
  { id: 'r-hau-3', universityId: 'hau', author: 'Esther I.', role: 'BEd student', rating: 3.5, date: 'Sep 2025', text: 'A growing private university with a welcoming atmosphere. Facilities are improving year by year.' },
  // ULK
  { id: 'r-ulk-1', universityId: 'ulk', author: 'Aloys N.', role: 'LLB graduate', rating: 4.5, date: 'May 2026', text: 'ULK has one of the best law faculties in Rwanda, with many graduates now in the judiciary and parliament.' },
  { id: 'r-ulk-2', universityId: 'ulk', author: 'Claudine M.', role: 'BSc Computer Science student', rating: 4, date: 'Feb 2026', text: 'A busy, well-known campus in Kigali with good IT labs. The digital library is a great resource.' },
  { id: 'r-ulk-3', universityId: 'ulk', author: 'Jean Bosco H.', role: 'BSc Accounting & Finance graduate', rating: 4, date: 'Oct 2025', text: 'Strong business faculty with great networks. ULK graduates are well respected by employers in Rwanda.' },
  // University of Kigali
  { id: 'r-ukigali-1', universityId: 'ukigali', author: 'Divine U.', role: 'BSc (Hons) Accounting graduate', rating: 4.5, date: 'Jun 2026', text: 'Modern facilities and a curriculum built around what employers actually need. The admissions team is very supportive.' },
  { id: 'r-ukigali-2', universityId: 'ukigali', author: 'Eric K.', role: 'BSc (Hons) Computer Science student', rating: 4, date: 'Mar 2026', text: 'A growing university with great IT programs and evening classes that suit working students.' },
  { id: 'r-ukigali-3', universityId: 'ukigali', author: 'Sandrine I.', role: 'BA Public Administration graduate', rating: 4, date: 'Dec 2025', text: 'Practical, career-focused teaching. The Kigali campus is central and easy to reach.' },
  // INES-Ruhengeri
  { id: 'r-ines-1', universityId: 'ines', author: 'Patrick B.', role: 'BSc Civil Engineering student', rating: 4.5, date: 'Apr 2026', text: 'The engineering block is excellent and the campus views of Mount Muhabura are unforgettable. Practical, hands-on training.' },
  { id: 'r-ines-2', universityId: 'ines', author: 'Aimee M.', role: 'BSc General Nursing student', rating: 4, date: 'Jan 2026', text: 'A well-organized nursing program with strong clinical placements in the region.' },
  { id: 'r-ines-3', universityId: 'ines', author: 'Emmanuel G.', role: 'BSc Computer Science graduate', rating: 4, date: 'Sep 2025', text: 'INES is a gem in the north. Focused, applied teaching and a supportive Catholic community.' },
  // AUCA
  { id: 'r-auca-1', universityId: 'auca', author: 'Pacifique H.', role: 'BSc Nursing student', rating: 4, date: 'May 2026', text: 'A peaceful campus in Masoro with strong health sciences programs. The Adventist ethos creates a caring environment.' },
  { id: 'r-auca-2', universityId: 'auca', author: 'Bella U.', role: 'Bachelor of Business Administration graduate', rating: 4, date: 'Feb 2026', text: 'AUCA has a proud history as Rwanda\'s first private university. Good teaching and a welcoming community.' },
  { id: 'r-auca-3', universityId: 'auca', author: 'Clovis N.', role: 'BSc Information Technology student', rating: 3.5, date: 'Aug 2025', text: 'The Gishushu science campus is modern. Programs are solid, and the community is friendly.' },
  // Catholic University of Rwanda
  { id: 'r-cur-1', universityId: 'cur', author: 'Angela M.', role: 'Bachelor in Nursing & Midwifery student', rating: 4, date: 'Apr 2026', text: 'A dedicated health faculty with a strong practical focus. The Catholic community is supportive and welcoming.' },
  { id: 'r-cur-2', universityId: 'cur', author: 'Fabrice K.', role: 'Bachelor of Education graduate', rating: 4, date: 'Jan 2026', text: 'CUR is well placed in Huye and produces good teachers. Lecturers are approachable and committed.' },
  { id: 'r-cur-3', universityId: 'cur', author: 'Josiane D.', role: 'Bachelor in Social Work student', rating: 3.5, date: 'Sep 2025', text: 'Meaningful programs with a community-service focus. The campus is calm and well run.' },
  // UNILAK
  { id: 'r-unilak-1', universityId: 'unilak', author: 'Fidele M.', role: 'BSc Software Engineering graduate', rating: 4, date: 'Jun 2026', text: 'UNILAK is one of the biggest private universities in Rwanda. The IT programs are practical and up to date.' },
  { id: 'r-unilak-2', universityId: 'unilak', author: 'Grace N.', role: 'BBA Accounting & Finance student', rating: 4, date: 'Mar 2026', text: 'Convenient Kigali campus with evening options for working students. Supportive staff and good business faculty.' },
  { id: 'r-unilak-3', universityId: 'unilak', author: 'Isaac T.', role: 'Bachelor of Laws graduate', rating: 4, date: 'Nov 2025', text: 'A respected law program with campuses across the country. Graduates are well prepared for legal careers.' },
];

export function getReviewsByUniversity(universityId: string): Review[] {
  return reviews.filter((r) => r.universityId === universityId);
}
