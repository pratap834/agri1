# Research Paper Templates - FarmWise Agricultural AI

This directory contains LaTeX templates and resources for writing research papers about the FarmWise Agricultural AI system.

## 📄 Available Papers

### 1. FarmWise System Paper (`farmwise_system_paper.tex`)
Comprehensive paper covering the entire FarmWise Agricultural AI system including:
- Multi-model architecture (crop recommendation, disease detection, fertilizer, yield prediction)
- Machine learning models (EfficientNet, Random Forest, XGBoost, ensemble methods)
- API design and microservices architecture
- MongoDB integration and real-time processing
- Frontend implementation with Next.js
- Results and deployment analysis

**Target**: ICML, NeurIPS, AAAI, ICLR, or agricultural AI conferences

### 2. Quantum_leaf Paper (`quantum_leaf_paper.tex`)
Specialized paper on the hybrid quantum-classical CNN for disease detection:
- Variational quantum circuits (4-qubit and 8-qubit variants)
- Hybrid architecture with EfficientNet + VQC
- PennyLane implementation details
- Training methodology and gradient computation
- Comparative analysis vs classical models
- Practical deployment considerations

**Target**: Quantum Machine Learning conferences, QIP, Nature Quantum Information, Physical Review journals

## 🔧 Requirements

### LaTeX Distribution
Install a complete LaTeX distribution:
- **Windows**: MiKTeX or TeX Live
- **macOS**: MacTeX
- **Linux**: TeX Live

### Required Packages
The templates use standard IEEE packages:
- `IEEEtran` - IEEE conference/journal formatting
- `cite` - Citation management
- `amsmath, amssymb, amsfonts` - Mathematical symbols
- `graphicx` - Figure inclusion
- `booktabs` - Professional tables
- `hyperref` - PDF links and references
- `algorithm, algorithmic` - Algorithm typesetting
- `braket` - Quantum notation (Quantum_leaf paper only)

Most distributions include these by default. If missing, install via package manager:
```bash
# MiKTeX
mpm --install=IEEEtran --install=booktabs --install=algorithm2e

# TeX Live
tlmgr install IEEEtran booktabs algorithm2e braket
```

## 📝 How to Use

### Step 1: Choose Your Paper Template
Copy the appropriate template:
```bash
cp farmwise_system_paper.tex my_paper.tex
# or
cp quantum_leaf_paper.tex my_quantum_paper.tex
```

### Step 2: Update Author Information
Edit the `\author{}` block in your copy:
```latex
\author{
\IEEEauthorblockN{Your Name\IEEEauthorrefmark{1}, 
Co-Author Name\IEEEauthorrefmark{2}}
\IEEEauthorblockA{\IEEEauthorrefmark{1}Department Name\\
University Name\\
Email: yourname@university.edu}
}
```

### Step 3: Replace Placeholder Content

#### Replace Example Numbers
Search for placeholder metrics and replace with your actual results:
- Test accuracies (e.g., `94.3%`, `91.2%`)
- Training times (e.g., `30 hours`, `70 hours`)
- Dataset sizes (e.g., `87,848 images`)
- API response times (e.g., `450ms average`)

#### Add Your Figures
1. Create a `figures/` subdirectory in the same location as your `.tex` file
2. Generate figures from your experiments (PNG, PDF, or EPS format)
3. Replace placeholder image names:
   - `architecture_diagram.png` → Your system architecture
   - `confusion_matrix.png` → Your confusion matrix
   - `learning_curves.png` → Your training curves
   - `vqc_circuit.png` → Circuit diagram (Quantum paper)
   - etc.

#### Generate Tables from Your Data
Replace example data in tables with your actual experimental results:
```latex
% Example table to update
\begin{table}[!t]
\caption{Your Results}
\label{tab:results}
\centering
\begin{tabular}{@{}lcc@{}}
\toprule
\textbf{Model} & \textbf{Accuracy} & \textbf{F1-Score} \\ \midrule
Your Model 1 & XX.X\% & XX.X\% \\
Your Model 2 & XX.X\% & XX.X\% \\
\bottomrule
\end{tabular}
\end{table}
```

### Step 4: Compile the Paper

#### Using Command Line
```bash
# Generate PDF (run twice for references)
pdflatex my_paper.tex
bibtex my_paper
pdflatex my_paper.tex
pdflatex my_paper.tex

# Result: my_paper.pdf
```

#### Using VS Code
1. Install "LaTeX Workshop" extension
2. Open `.tex` file
3. Press `Ctrl+Alt+B` (Windows/Linux) or `Cmd+Alt+B` (macOS)
4. View PDF with `Ctrl+Alt+V`

#### Using Overleaf
1. Upload `.tex` file and `references.bib` to Overleaf project
2. Click "Recompile" button
3. Download PDF when ready

### Step 5: Manage References

The `references.bib` file contains 50+ pre-populated references for:
- Deep learning (LeCun, He, Krizhevsky, etc.)
- Quantum ML (Biamonte, Preskill, Schuld, McClean, etc.)
- Agricultural AI (Hughes, Mohanty, Ferentinos, etc.)
- ML frameworks (PyTorch, TensorFlow, PennyLane, scikit-learn)

Add your own references:
```bibtex
@article{yourpaper2024,
  title={Your Paper Title},
  author={Author, Name and Coauthor, Name},
  journal={Journal Name},
  volume={X},
  pages={XXX--XXX},
  year={2024}
}
```

Cite in text:
```latex
Recent work \cite{yourpaper2024} has shown...
```

## 📊 Creating Figures

### Recommended Tools

#### Python (Matplotlib/Seaborn)
```python
import matplotlib.pyplot as plt
import seaborn as sns

# Confusion matrix
plt.figure(figsize=(10, 8))
sns.heatmap(conf_matrix, annot=True, fmt='d', cmap='Blues')
plt.title('Confusion Matrix - Disease Detection')
plt.xlabel('Predicted')
plt.ylabel('Actual')
plt.savefig('figures/confusion_matrix.png', dpi=300, bbox_inches='tight')

# Learning curves
plt.figure(figsize=(10, 6))
plt.plot(epochs, train_loss, label='Training Loss')
plt.plot(epochs, val_loss, label='Validation Loss')
plt.xlabel('Epoch')
plt.ylabel('Loss')
plt.legend()
plt.grid(True)
plt.savefig('figures/learning_curves.png', dpi=300, bbox_inches='tight')
```

#### Architecture Diagrams
- **Draw.io**: Free online diagram tool (diagrams.net)
- **Inkscape**: Vector graphics editor
- **PowerPoint/Keynote**: Export as high-res PNG
- **TikZ**: LaTeX native diagrams (advanced)

#### Quantum Circuit Diagrams
```python
import pennylane as qml
from matplotlib import pyplot as plt

dev = qml.device('default.qubit', wires=4)

@qml.qnode(dev)
def circuit(angles):
    for i in range(4):
        qml.RY(angles[i], wires=i)
    for i in range(4):
        qml.CNOT(wires=[i, (i+1) % 4])
    return [qml.expval(qml.PauliZ(i)) for i in range(4)]

# Draw circuit
fig, ax = qml.draw_mpl(circuit)([0.1, 0.2, 0.3, 0.4])
plt.savefig('figures/vqc_circuit.png', dpi=300, bbox_inches='tight')
```

### Figure Best Practices
- **Resolution**: Save at 300 DPI minimum for print quality
- **Format**: PNG for photos/complex plots, PDF/EPS for diagrams
- **Size**: Use `\includegraphics[width=0.45\textwidth]{file}` to fit column
- **Captions**: Descriptive captions (what + why)
- **Labels**: Large enough to read when scaled down

## 📐 Table Guidelines

### Professional Tables
Use `booktabs` package for clean tables:
```latex
\begin{table}[!t]
\caption{Model Performance Comparison}
\label{tab:comparison}
\centering
\begin{tabular}{@{}lcccc@{}}
\toprule
\textbf{Model} & \textbf{Accuracy} & \textbf{Precision} & \textbf{Recall} & \textbf{F1} \\ 
\midrule
Baseline & 92.3\% & 91.8\% & 92.0\% & 91.9\% \\
Ours & 94.3\% & 94.1\% & 94.0\% & 94.0\% \\
\bottomrule
\end{tabular}
\end{table}
```

### Table Best Practices
- Use `@{}` to remove side padding
- Use `\toprule`, `\midrule`, `\bottomrule` (not `\hline`)
- Bold headers with `\textbf{}`
- Align numbers consistently
- Keep tables small (fit on one column if possible)

## 🎯 Writing Tips

### Abstract
- **Length**: 150-250 words
- **Structure**: Problem → Approach → Results → Impact
- **Include**: Specific numbers (accuracy, speedup, etc.)
- **Avoid**: Citations, abbreviations (define first)

### Introduction
- **Hook**: Start with motivation (why this problem matters)
- **Problem Statement**: Clear definition of what you're solving
- **Contributions**: Numbered list of novel contributions
- **Roadmap**: "Section II covers..., Section III presents..."

### Experiments
- **Reproducibility**: Exact hyperparameters, random seeds, hardware specs
- **Baselines**: Compare to state-of-the-art and ablations
- **Ablation Studies**: Show each component's contribution
- **Error Bars**: Include standard deviation where applicable

### Results
- **Figures First**: Design figures to tell the story
- **Highlight Key Results**: Bold important numbers in tables
- **Statistical Significance**: Use t-tests, confidence intervals
- **Failure Cases**: Discuss when/why model fails

### Discussion
- **Interpret Results**: Don't just restate, explain why
- **Limitations**: Be honest about weaknesses
- **Future Work**: Concrete next steps (not vague wishes)
- **Broader Impact**: Real-world implications

## 🚀 Submission Checklist

Before submitting:
- [ ] All author names and affiliations correct
- [ ] Abstract under word limit
- [ ] All figures have captions and are referenced in text
- [ ] All tables have captions and are referenced in text
- [ ] All citations in `references.bib` and formatted correctly
- [ ] Consistent terminology (e.g., "dataset" vs "data set")
- [ ] No "TODO" or placeholder text remains
- [ ] Spell check (US English for IEEE)
- [ ] Page limit met (typically 8-10 pages for conferences)
- [ ] Blind submission requirements met (if applicable)
- [ ] Supplementary materials prepared (code, data, appendix)

## 📚 Target Venues

### FarmWise System Paper
**Tier 1 (Top AI/ML):**
- NeurIPS (Neural Information Processing Systems)
- ICML (International Conference on Machine Learning)
- ICLR (International Conference on Learning Representations)
- AAAI (Association for Advancement of Artificial Intelligence)

**Application-Focused:**
- CVPR (Computer Vision and Pattern Recognition)
- ECCV (European Conference on Computer Vision)
- ICCV (International Conference on Computer Vision)

**Agricultural AI:**
- Computers and Electronics in Agriculture (Elsevier)
- Precision Agriculture (Springer)
- Agricultural Systems (Elsevier)

### Quantum_leaf Paper
**Quantum Computing:**
- QIP (Quantum Information Processing) - Conference
- TQC (Theory of Quantum Computation) - Conference

**Quantum ML:**
- Nature Quantum Information
- Quantum Machine Intelligence (Springer)
- Quantum Science and Technology (IOP)

**Physics:**
- Physical Review A
- Physical Review Letters
- Physical Review X Quantum

**AI with Quantum Focus:**
- QTML (Quantum Techniques in Machine Learning) - Workshop

## 🔄 Version Control

Track paper versions:
```bash
# Git versioning
git add my_paper.tex references.bib figures/
git commit -m "Draft v1: Added experimental results"

# Create submission snapshot
git tag submission-neurips-2024
```

## 📧 Support

For questions about:
- **LaTeX issues**: Check TeX StackExchange or Overleaf documentation
- **FarmWise system**: Refer to main README.md and implementation files
- **Experiments**: Review backend/models/ and backend/training/ code
- **Quantum model**: See backend/models/quantum_leaf/ directory

## 📖 Additional Resources

### LaTeX Learning
- [Overleaf Tutorials](https://www.overleaf.com/learn)
- [LaTeX Wikibook](https://en.wikibooks.org/wiki/LaTeX)
- [IEEE Author Center](https://ieeeauthorcenter.ieee.org/)

### Writing Guides
- [How to Write a Great Research Paper](https://www.microsoft.com/en-us/research/academic-program/write-great-research-paper/)
- [Tips for Writing Technical Papers](https://cs.stanford.edu/people/widom/paper-writing.html)
- [NeurIPS Reviewer Guidelines](https://nips.cc/Conferences/2024/ReviewerGuidelines)

### Figure Design
- [Ten Simple Rules for Better Figures](https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1003833)
- [Matplotlib Gallery](https://matplotlib.org/stable/gallery/index.html)
- [Seaborn Tutorial](https://seaborn.pydata.org/tutorial.html)

## 📝 Notes

- **Placeholder Content**: All numbers, figures, and results in templates are examples. Replace with your actual experimental data.
- **Citation Style**: IEEE format (numeric). Adjust if target venue requires different style (e.g., APA, Chicago).
- **Page Limits**: Templates are structured for 8-10 page conference papers. Extend for journal submissions.
- **Supplementary Materials**: Consider creating appendix for additional results, proofs, or implementation details.

---

**Good luck with your research paper! 🎓📄🚀**
