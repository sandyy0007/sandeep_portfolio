import { ResearchPaper } from "@/types";

export const RESEARCH_PAPERS: ResearchPaper[] = [
  {
    id: "os-dba-mpqat",
    title: "Mixed Precision Quantization-Aware Training: Dynamic Bit-Width Allocation Frameworks",
    authors: ["Sandeep", "Dr. Vishal Shrivastava", "Dr. Akhil Pandey"],
    researchArea: "Deep Learning / Model Compression / Quantization-Aware Training",
    abstract:
      "Proposes OS-DBA (Optimizer-State Dynamic Bit-width Allocation), scoring each layer and candidate bit-width using a diagonal second-order model derived from Adam's second-moment buffer and solving an exact multiple-choice knapsack problem under a weight-memory budget.",
    technicalContribution:
      "Evaluated 108 QAT runs across CIFAR-10 and Fashion-MNIST (2.5 & 3.0 average bits). Achieved +0.54 ± 0.15 accuracy over uniform 3-bit QAT at identical memory and matched 3-bit accuracy with 17% less memory while costing ~550× less than Hessian-trace estimation.",
    status: "Manuscript Ready",
    conferenceInfo: "Arya College of Engineering & I.T., Jaipur — Full Manuscript",
    pdfPath: "/evidence/research/mixed-precision-qat-os-dba.pdf",
    verificationStatus: "verified",
  },
  {
    id: "cloud-edge-attention-lstm",
    title: "An Intelligent Cloud-Edge Collaborative Framework for Resource Demand Prediction and Dynamic Scheduling",
    authors: ["Sandeep", "Dr. Vishal Shrivastava", "Dr. Akhil Pandey"],
    researchArea: "Cloud-Edge Computing / Time-Series Forecasting / Resource Scheduling",
    abstract:
      "Presents a proactive cloud-edge resource demand prediction and dynamic task scheduling framework combining multi-source heterogeneous telemetry with an Attention-LSTM predictor and an adaptive ILP/greedy scheduler.",
    technicalContribution:
      "Evaluated on the Google Cluster Dataset (1–10 hour prediction horizons), achieving 12.89% RMSE at 10 hours, 85.13% average resource utilization, and 124.07 ms average task latency (26.2% lower than Static Polling).",
    status: "Manuscript Ready",
    conferenceInfo: "Arya College of Engineering & I.T., Jaipur — Full Manuscript",
    pdfPath: "/evidence/research/cloud-edge-attention-lstm-scheduling.pdf",
    verificationStatus: "verified",
  },
  {
    id: "molecular-sensing-quantum-biomedical",
    title: "Molecular Sensing and Quantum-Enhanced Biomedical Intelligence for Precision Healthcare",
    authors: ["Sandeep", "Gautam", "Er. Ram Babu Buri", "Dr. Vishal Shrivastava", "Dr. Akhil Pandey"],
    researchArea: "Quantum Sensing / Biomedical AI / Uncertainty Quantification",
    abstract:
      "Develops a nine-stage end-to-end conceptual architecture connecting molecular/chemical sensing targets, NV-center/OPM quantum transduction, noise-aware calibration, and uncertainty-quantified AI/QML inference for clinically auditable biomarker estimation.",
    technicalContribution:
      "Defines a formal data-and-uncertainty interface propagating sensor-level shot/decoherence noise alongside model predictive uncertainty, plus a reproducible validation protocol benchmarking hybrid QML against classical baselines.",
    status: "Manuscript Ready",
    conferenceInfo: "Arya College of Engineering & I.T., Jaipur — Full Manuscript",
    pdfPath: "/evidence/research/molecular-sensing-quantum-biomedical-ai.pdf",
    verificationStatus: "verified",
  },
];
