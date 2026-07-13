import React, { useState } from 'react';
import { Plus, Trash2, FileText, Download, Briefcase, GraduationCap, Code, User, ArrowRight, Loader } from 'lucide-react';
import { callGroqAPI } from '../utils/groq';

const SKILLS_DATABASE = [
  'Java', 'JavaScript', 'TypeScript', 'Python', 'C++', 'C#', 'Go', 'Ruby', 'PHP',
  'Selenium', 'Playwright', 'Cypress', 'TestNG', 'JUnit', 'Appium',
  'Blue Prism', 'UiPath', 'Automation Anywhere',
  'REST API', 'SOAP', 'Postman', 'JIRA', 'Confluence',
  'Git', 'GitHub Actions', 'Jenkins', 'GitLab CI', 'Docker', 'Kubernetes',
  'MySQL', 'PostgreSQL', 'MongoDB', 'SQL',
  'React', 'Node.js', 'Express', 'Angular', 'Vue.js',
  'AWS', 'Azure', 'GCP',
  'Page Object Model (POM)', 'BDD', 'Cucumber', 'Gherkin',
  'Manual Testing', 'Test Case Design', 'Bug Reporting', 'Agile', 'Scrum',
  'Model Context Protocol (MCP)', 'Maven', 'Gradle',
];

function SkillsInput({ skills, setSkills }) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const skillList = skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : [];

  const handleChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    if (val.trim().length > 0) {
      const filtered = SKILLS_DATABASE.filter(s =>
        s.toLowerCase().startsWith(val.toLowerCase()) && !skillList.includes(s)
      );
      setSuggestions(filtered.slice(0, 6));
    } else {
      setSuggestions([]);
    }
  };

  const addSkill = (skill) => {
    const newSkills = [...skillList, skill].join(', ');
    setSkills(newSkills);
    setInputValue('');
    setSuggestions([]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      addSkill(inputValue.trim());
    }
  };

  const removeSkill = (skill) => {
    setSkills(skillList.filter(s => s !== skill).join(', '));
  };

  return (
    <div style={{ position: 'relative', marginBottom: suggestions.length > 0 ? '220px' : '0', transition: 'margin-bottom 0.15s' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
        {skillList.map((skill, i) => (
          <span key={i} style={{ background: 'var(--accent-primary)', color: '#fff', padding: '0.3rem 0.7rem', borderRadius: '999px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {skill}
            <span style={{ cursor: 'pointer', fontWeight: 700 }} onClick={() => removeSkill(skill)}>×</span>
          </span>
        ))}
      </div>
      <input
        type="text"
        className="form-control"
        placeholder="Type a skill (e.g. J for Java, JavaScript...)"
        value={inputValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
      {suggestions.length > 0 && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            background: '#1a1a2e',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            marginTop: '6px',
            zIndex: 999,
            maxHeight: '200px',
            overflowY: 'auto',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          }}
        >
          {suggestions.map((s, i) => (
            <div
              key={i}
              onClick={() => addSkill(s)}
              onMouseDown={(e) => e.preventDefault()}
              style={{
                padding: '0.7rem 1rem',
                cursor: 'pointer',
                borderBottom: i !== suggestions.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                fontSize: '0.9rem',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              {s}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ResumeBuilder({ hasApiKey, openSettings }) {
  const [activeTab, setActiveTab] = useState('personal');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedResume, setGeneratedResume] = useState('');
  const [previewData, setPreviewData] = useState(null);

  const [personal, setPersonal] = useState({
    fullName: '',
    email: '',
    phone: '',
    targetRole: '',
    linkedin: '',
    github: '',
    portfolio: '',
    location: '', 
  });

  const [experiences, setExperiences] = useState([
    { id: 1, company: '', role: '', startDate: '', endDate: '', currentlyWorking: false, bullets: '' }
  ]);

  const [educations, setEducations] = useState([
    { id: 1, school: '', degree: '', year: '' }
  ]);

  const [skills, setSkills] = useState('');
  const [certifications, setCertifications] = useState('');

  const [projects, setProjects] = useState([
    { id: 1, name: '', description: '' }
  ]);

  const handlePersonalChange = (e) => {
    setPersonal({ ...personal, [e.target.name]: e.target.value });
  };

  const addExperience = () => {
    setExperiences([...experiences, { id: Date.now(), company: '', role: '', startDate: '', endDate: '', currentlyWorking: false, bullets: '' }]);
  };

  const removeExperience = (id) => {
    if (experiences.length > 1) {
      setExperiences(experiences.filter(exp => exp.id !== id));
    }
  };

  const handleExperienceChange = (id, field, value) => {
    setExperiences(experiences.map(exp => exp.id === id ? { ...exp, [field]: value } : exp));
  };

  const addEducation = () => {
    setEducations([...educations, { id: Date.now(), school: '', degree: '', year: '' }]);
  };

  const removeEducation = (id) => {
    if (educations.length > 1) {
      setEducations(educations.filter(edu => edu.id !== id));
    }
  };

  const handleEducationChange = (id, field, value) => {
    setEducations(educations.map(edu => edu.id === id ? { ...edu, [field]: value } : edu));
  };

  const addProject = () => {
    setProjects([...projects, { id: Date.now(), name: '', description: '' }]);
  };

  const removeProject = (id) => {
    if (projects.length > 1) {
      setProjects(projects.filter(proj => proj.id !== id));
    }
  };

  const handleProjectChange = (id, field, value) => {
    setProjects(projects.map(proj => proj.id === id ? { ...proj, [field]: value } : proj));
  };

  const formatDate = (monthStr) => {
    if (!monthStr) return '';
    const [year, month] = monthStr.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[parseInt(month, 10) - 1]} ${year}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasApiKey) {
      setError('Please add your Groq API Key in Settings to build your resume.');
      openSettings();
      return;
    }

    setLoading(true);
    setError('');

    const expText = experiences.map(exp => `
Company: ${exp.company}
Role: ${exp.role}
Duration: ${formatDate(exp.startDate)} - ${exp.currentlyWorking ? 'Present' : formatDate(exp.endDate)}
Key Achievements:
${exp.bullets}
    `).join('\n---\n');

    const eduText = educations.map(edu => `
School/University: ${edu.school}
Degree: ${edu.degree}
Graduation Year: ${edu.year}
    `).join('\n---\n');

    const projText = projects.map(proj => `
Project Name: ${proj.name}
Description: ${proj.description}
    `).join('\n---\n');

    const prompt = `
You are an expert resume writer specializing in ATS-optimized resumes for tech and QA/automation roles.
Analyze the provided user inputs and construct a crisp 3-4 sentence professional profile summary paragraph in the third person. 
Do not use personal pronouns. Organize the technical skills into clean semantic groupings based on the inputs provided.

### TARGET JOB ROLE
${personal.targetRole}

### WORK EXPERIENCE DATA
${expText}

### TECHNICAL SKILLS INPUT
${skills}

Return your response in this explicit JSON format so that the system can map it to perfect UI alignments:
{
  "profileSummary": "Your crisp 3-4 sentence third-person summary here...",
  "skillsCategorized": [
    { "category": "RPA", "list": "Blue Prism, Automation Anywhere" },
    { "category": "Test Automation", "list": "Selenium (Java), Playwright" }
  ]
}
Ensure you return ONLY valid parseable JSON. No conversational text wrappers.
`;

    try {
      const response = await callGroqAPI(prompt);
      const cleanJson = response.replace(/```json|```/g, '').trim();
      const parsedAI = JSON.parse(cleanJson);

      const structuredData = {
        personal,
        profileSummary: parsedAI.profileSummary,
        skillsCategorized: parsedAI.skillsCategorized,
        experiences: experiences.map(exp => ({
          ...exp,
          duration: `${formatDate(exp.startDate)} – ${exp.currentlyWorking ? 'Present' : formatDate(exp.endDate)}`,
          bulletPoints: exp.bullets.split('\n').map(b => b.replace(/^[\s•\-\*]+/, '').trim()).filter(Boolean)
        })),
        projects: projects.map(proj => ({
          ...proj,
          bulletPoints: proj.description.split('\n').map(b => b.replace(/^[\s•\-\*]+/, '').trim()).filter(Boolean)
        })),
        educations,
        certificationsList: certifications.split('\n').map(c => c.trim()).filter(Boolean)
      };

      setPreviewData(structuredData);
      
      let md = `# ${personal.fullName}\n`;
      const contactInfo = [personal.location, personal.email, personal.phone, personal.linkedin, personal.github, personal.portfolio].filter(Boolean);
      md += `${contactInfo.join(' • ')}\n\n## Profile Summary\n${structuredData.profileSummary}\n\n## Technical Skills\n`;
      structuredData.skillsCategorized.forEach(s => { md += `**${s.category}:** ${s.list}\n`; });
      setGeneratedResume(md);

    } catch (err) {
      setError(err.message || 'Something went wrong while parsing the structure optimization.');
    } finally {
      setLoading(false);
    }
  };

  const buildCleanHTMLString = () => {
    if (!previewData) return '';
    const { personal, profileSummary, skillsCategorized, experiences, projects, educations, certificationsList } = previewData;

    // Filter clean items and join onto exactly one uniform text row line
    const contactArray = [
      personal.location, 
      personal.email, 
      personal.phone, 
      personal.linkedin ? `LinkedIn: ${personal.linkedin.replace(/^(https?:\/\/)?(www\.)?/, '')}` : '', 
      personal.github ? `GitHub: ${personal.github.replace(/^(https?:\/\/)?(www\.)?/, '')}` : '', 
      personal.portfolio ? `Portfolio: ${personal.portfolio.replace(/^(https?:\/\/)?(www\.)?/, '')}` : ''
    ].filter(Boolean);

    return `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 800px; margin: 0 auto; color: #000; background: #fff; line-height: 1.5; font-size: 10.5pt;">
        <!-- Single Row Header Section -->
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="font-size: 22pt; text-transform: uppercase; margin: 0 0 6px 0; font-weight: bold; letter-spacing: 0.5px;">${personal.fullName}</h1>
          <div style="font-size: 10pt; color: #000; font-weight: normal; word-spacing: 1px;">
            ${contactArray.join(' &bull; ')}
          </div>
        </div>

        <!-- Summary -->
        <div style="margin-bottom: 18px;">
          <h2 style="font-size: 11.5pt; text-transform: uppercase; border-bottom: 1px solid #000; padding-bottom: 2px; margin: 0 0 8px 0; font-weight: bold; letter-spacing: 0.5px;">Profile Summary</h2>
          <p style="margin: 0; text-align: justify; font-size: 10.5pt;">${profileSummary}</p>
        </div>

        <!-- Skills -->
        <div style="margin-bottom: 18px;">
          <h2 style="font-size: 11.5pt; text-transform: uppercase; border-bottom: 1px solid #000; padding-bottom: 2px; margin: 0 0 8px 0; font-weight: bold; letter-spacing: 0.5px;">Technical Skills</h2>
          <div style="margin: 0; font-size: 10.5pt;">
            ${skillsCategorized.map(s => `<div style="margin-bottom: 4px;"><strong>${s.category}:</strong> ${s.list}</div>`).join('')}
          </div>
        </div>

        <!-- Experience -->
        <div style="margin-bottom: 18px;">
          <h2 style="font-size: 11.5pt; text-transform: uppercase; border-bottom: 1px solid #000; padding-bottom: 2px; margin: 0 0 8px 0; font-weight: bold; letter-spacing: 0.5px;">Professional Experience</h2>
          ${experiences.map(exp => `
            <div style="margin-bottom: 12px;">
              <div style="display: flex; justify-content: space-between; font-size: 10.5pt; margin-bottom: 4px;">
                <span><strong>${exp.role}</strong> &mdash; <em>${exp.company}</em></span>
                <span style="font-weight: 500;">${exp.duration}</span>
              </div>
              <ul style="margin: 0; padding-left: 22px; font-size: 10.5pt;">
                ${exp.bulletPoints.map(pt => `<li style="margin-bottom: 3px; text-align: justify;">${pt}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>

        <!-- Projects -->
        <div style="margin-bottom: 18px;">
          <h2 style="font-size: 11.5pt; text-transform: uppercase; border-bottom: 1px solid #000; padding-bottom: 2px; margin: 0 0 8px 0; font-weight: bold; letter-spacing: 0.5px;">Projects</h2>
          ${projects.map(proj => `
            <div style="margin-bottom: 12px;">
              <div style="font-weight: bold; font-size: 10.5pt; margin-bottom: 4px;">${proj.name}</div>
              <ul style="margin: 0; padding-left: 22px; font-size: 10.5pt;">
                ${proj.bulletPoints.map(pt => `<li style="margin-bottom: 3px; text-align: justify;">${pt}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>

        <!-- Education -->
        <div style="margin-bottom: 18px;">
          <h2 style="font-size: 11.5pt; text-transform: uppercase; border-bottom: 1px solid #000; padding-bottom: 2px; margin: 0 0 8px 0; font-weight: bold; letter-spacing: 0.5px;">Education</h2>
          ${educations.map(edu => `
            <div style="display: flex; justify-content: space-between; font-size: 10.5pt; margin-bottom: 5px;">
              <span><strong>${edu.degree}</strong> &mdash; ${edu.school}</span>
              <span style="font-weight: 500;">${edu.year}</span>
            </div>
          `).join('')}
        </div>

        <!-- Certifications -->
        ${certificationsList.length > 0 ? `
        <div>
          <h2 style="font-size: 11.5pt; text-transform: uppercase; border-bottom: 1px solid #000; padding-bottom: 2px; margin: 0 0 8px 0; font-weight: bold; letter-spacing: 0.5px;">Certifications</h2>
          <ul style="margin: 0; padding-left: 22px; font-size: 10.5pt;">
            ${certificationsList.map(cert => `<li style="margin-bottom: 3px;">${cert}</li>`).join('')}
          </ul>
        </div>
        ` : ''}
      </div>
    `;
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadWord = () => {
    const htmlContent = buildCleanHTMLString();
    const fullHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Resume</title></head>
      <body>
        ${htmlContent}
      </body>
      </html>
    `;
    const blob = new Blob(['\ufeff', fullHtml], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${personal.fullName || 'Resume'}_ATS_Format.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <style>{`
        @media print {
          body * { visibility: hidden; background: #fff !important; color: #000 !important; }
          .print-container, .print-container * { visibility: visible; }
          .print-container { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; margin: 0 !important; padding: 0 !important; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="no-print">
        <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', marginBottom: '0.5rem' }}>Resume Builder</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Create an ATS-friendly, cleanly aligned single or double column resume matching your requested blueprint.
        </p>

        {!hasApiKey && (
          <div className="alert-box alert-warning">
            <div>
              You need a Groq API Key to generate resumes.{' '}
              <button
                onClick={openSettings}
                style={{ background: 'none', border: 'none', color: '#ffaf3f', textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}
              >
                Configure Settings Key
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="workspace-layout">
        <div className="glass-card no-print" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.75rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
            <button type="button" className={`nav-btn ${activeTab === 'personal' ? 'active' : ''}`} onClick={() => setActiveTab('personal')} style={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
              <User size={14} /> Personal
            </button>
            <button type="button" className={`nav-btn ${activeTab === 'experience' ? 'active' : ''}`} onClick={() => setActiveTab('experience')} style={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
              <Briefcase size={14} /> Experience
            </button>
            <button type="button" className={`nav-btn ${activeTab === 'education' ? 'active' : ''}`} onClick={() => setActiveTab('education')} style={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
              <GraduationCap size={14} /> Education
            </button>
            <button type="button" className={`nav-btn ${activeTab === 'projects' ? 'active' : ''}`} onClick={() => setActiveTab('projects')} style={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
              <Code size={14} /> Projects & Skills
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {activeTab === 'personal' && (
              <div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Personal Details</h3>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input type="text" name="fullName" className="form-control" placeholder="Mithun R I" value={personal.fullName} onChange={handlePersonalChange} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input type="email" name="email" className="form-control" placeholder="mithun@example.com" value={personal.email} onChange={handlePersonalChange} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number *</label>
                    <input type="tel" name="phone" className="form-control" placeholder="9047496840" value={personal.phone} onChange={handlePersonalChange} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Location (City, Country)</label>
                    <input type="text" name="location" className="form-control" placeholder="Ooty, India" value={personal.location} onChange={handlePersonalChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Target Job Role *</label>
                    <input type="text" name="targetRole" className="form-control" placeholder="QA & Automation Engineer" value={personal.targetRole} onChange={handlePersonalChange} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">LinkedIn Identification *</label>
                    <input type="text" name="linkedin" className="form-control" placeholder="linkedin.com/in/mithun-r-i" value={personal.linkedin} onChange={handlePersonalChange} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">GitHub Identification *</label>
                    <input type="text" name="github" className="form-control" placeholder="github.com/Mith-1830" value={personal.github} onChange={handlePersonalChange} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Portfolio URL (optional)</label>
                  <input type="url" name="portfolio" className="form-control" placeholder="yourportfolio.com" value={personal.portfolio} onChange={handlePersonalChange} />
                </div>
                <div style={{ textAlign: 'right', marginTop: '1.5rem' }}>
                  <button type="button" className="btn btn-primary" onClick={() => setActiveTab('experience')}>
                    Next: Experience <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'experience' && (
              <div>
                <div className="form-header-row">
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Work Experience</h3>
                  <button type="button" className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={addExperience}>
                    <Plus size={14} /> Add Experience
                  </button>
                </div>

                {experiences.map((exp, index) => (
                  <div key={exp.id} className="entry-card">
                    <div className="entry-card-header">
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-primary)' }}>Position #{index + 1}</span>
                      {experiences.length > 1 && (
                        <button type="button" className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => removeExperience(exp.id)}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Company *</label>
                        <input type="text" className="form-control" placeholder="Automatorr Technologies" value={exp.company} onChange={(e) => handleExperienceChange(exp.id, 'company', e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Role / Job Title *</label>
                        <input type="text" className="form-control" placeholder="QA & Automation Testing Intern" value={exp.role} onChange={(e) => handleExperienceChange(exp.id, 'role', e.target.value)} required />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Start Date *</label>
                        <input type="month" className="form-control" value={exp.startDate} onChange={(e) => handleExperienceChange(exp.id, 'startDate', e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">End Date {exp.currentlyWorking ? '' : '*'}</label>
                        <input type="month" className="form-control" value={exp.endDate} onChange={(e) => handleExperienceChange(exp.id, 'endDate', e.target.value)} disabled={exp.currentlyWorking} required={!exp.currentlyWorking} />
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                          <input type="checkbox" checked={exp.currentlyWorking} onChange={(e) => handleExperienceChange(exp.id, 'currentlyWorking', e.target.checked)} />
                          Currently working here
                        </label>
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Achievements & Bullet Points (One per line) *</label>
                      <textarea rows={4} className="form-control" placeholder="Underwent structured training in RPA using Blue Prism.&#10;Automated web application flows using Selenium Java." value={exp.bullets} onChange={(e) => handleExperienceChange(exp.id, 'bullets', e.target.value)} required />
                    </div>
                  </div>
                ))}

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setActiveTab('personal')}>Back</button>
                  <button type="button" className="btn btn-primary" onClick={() => setActiveTab('education')}>
                    Next: Education <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'education' && (
              <div>
                <div className="form-header-row">
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Education</h3>
                  <button type="button" className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={addEducation}>
                    <Plus size={14} /> Add Education
                  </button>
                </div>

                {educations.map((edu, index) => (
                  <div key={edu.id} className="entry-card">
                    <div className="entry-card-header">
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-primary)' }}>Education #{index + 1}</span>
                      {educations.length > 1 && (
                        <button type="button" className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => removeEducation(edu.id)}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <div className="form-row">
                      <div className="form-group" style={{ gridColumn: 'span 2' }}>
                        <label className="form-label">School / University *</label>
                        <input type="text" className="form-control" placeholder="SNS College of Technology" value={edu.school} onChange={(e) => handleEducationChange(edu.id, 'school', e.target.value)} required />
                      </div>
                    </div>
                    <div className="form-row" style={{ marginTop: '0.5rem' }}>
                      <div className="form-group">
                        <label className="form-label">Degree / Field of Study *</label>
                        <input type="text" className="form-control" placeholder="Master of Computer Applications (MCA)" value={edu.degree} onChange={(e) => handleEducationChange(edu.id, 'degree', e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Graduation Year or Range *</label>
                        <input type="text" className="form-control" placeholder="2023 – 2025" value={edu.year} onChange={(e) => handleEducationChange(edu.id, 'year', e.target.value)} required />
                      </div>
                    </div>
                  </div>
                ))}

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setActiveTab('experience')}>Back</button>
                  <button type="button" className="btn btn-primary" onClick={() => setActiveTab('projects')}>
                    Next: Projects & Skills <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'projects' && (
              <div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Technical Skills</h3>
                <div className="form-group">
                  <label className="form-label">Skills *</label>
                  <SkillsInput skills={skills} setSkills={setSkills} />
                </div>

                <div className="form-header-row" style={{ marginTop: '2rem' }}>
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Projects</h3>
                  <button type="button" className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={addProject}>
                    <Plus size={14} /> Add Project
                  </button>
                </div>

                {projects.map((proj, index) => (
                  <div key={proj.id} className="entry-card">
                    <div className="entry-card-header">
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-primary)' }}>Project #{index + 1}</span>
                      {projects.length > 1 && (
                        <button type="button" className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => removeProject(proj.id)}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Project Name *</label>
                      <input type="text" className="form-control" placeholder="OpenCart – End-to-End Automation Testing" value={proj.name} onChange={(e) => handleProjectChange(proj.id, 'name', e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Project Details / Accomplishments (One per line) *</label>
                      <textarea rows={3} className="form-control" placeholder="Automated key user flows: login, product search, and checkout.&#10;Implemented Page Object Model (POM) structure." value={proj.description} onChange={(e) => handleProjectChange(proj.id, 'description', e.target.value)} required />
                    </div>
                  </div>
                ))}

                <div className="form-header-row" style={{ marginTop: '2rem' }}>
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Certifications</h3>
                </div>
                <div className="form-group">
                  <label className="form-label">Certifications (one per line, optional)</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    placeholder={"Blue Prism Foundation Training\nBlue Prism ROM2"}
                    value={certifications}
                    onChange={(e) => setCertifications(e.target.value)}
                  />
                </div>

                {error && (
                  <div className="alert-box alert-danger" style={{ marginTop: '1.5rem' }}>
                    {error}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setActiveTab('education')}>Back</button>
                  <button type="submit" className="btn btn-primary" disabled={loading} style={{ flexGrow: 1, marginLeft: '1rem' }}>
                    {loading ? (
                      <>
                        <Loader className="loading-pulse" size={16} style={{ animation: 'spin 1s linear infinite' }} /> Generating Resume...
                      </>
                    ) : (
                      <>
                        <FileText size={18} /> Optimize & Build Resume
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
          <div className="glass-card no-print" style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
              <FileText size={16} /> ATS Preview Sheet
            </h3>
            {previewData && (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-success" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={handlePrint}>
                  <Download size={14} /> Print / Save PDF
                </button>
                <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={handleDownloadWord}>
                  <Download size={14} /> Export Word
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="glass-card" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '2.5rem', textAlign: 'left' }}>
              <div className="skeleton-title loading-pulse"></div>
              <div className="skeleton-text loading-pulse" style={{ width: '40%' }}></div>
              <div style={{ borderBottom: '1px solid var(--border-color)', margin: '1rem 0' }}></div>
              <div className="skeleton-text loading-pulse" style={{ width: '30%' }}></div>
              <div className="skeleton-text loading-pulse"></div>
              <div className="skeleton-text loading-pulse"></div>
              <div className="skeleton-text loading-pulse" style={{ width: '80%' }}></div>
            </div>
          ) : previewData ? (
            <div 
              className="resume-preview-container print-container" 
              style={{ background: '#fff', padding: '40px', borderRadius: '8px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', minHeight: '842px', boxSizing: 'border-box' }}
              dangerouslySetInnerHTML={{ __html: buildCleanHTMLString() }} 
            />
          ) : (
            <div className="glass-card" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
              <FileText size={48} style={{ color: 'var(--border-color-focus)', marginBottom: '1.5rem', opacity: 0.5 }} />
              <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '0.5rem' }}>No Resume Generated Yet</h3>
              <p style={{ maxWidth: '350px', fontSize: '0.9rem' }}>
                Fill out your details and click <strong>Optimize & Build Resume</strong> to assemble your tailored single-line contact ATS layout.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}