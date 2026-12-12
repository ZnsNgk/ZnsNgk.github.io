// Use the final issue date for sorting, even when the online-first date differs.
const papers = [
  {
    featured: true,
    year: 2024,
    venue: "IEEE Transactions on Image Processing",
    ranking: "CCF A",
    casZone: 1,
    title: "FDSR: An Interpretable Frequency Division Stepwise Process Based Single-Image Super-Resolution Network",
    authors: "P Xu, Q Liu, H Bao, et al.",
    doi: "10.1109/TIP.2024.3368960",
    code: "https://github.com/ZnsNgk/FDSR",
    project: "works/fdsr/index.html",
    zh: {
      role: "第一作者",
      description: "按频段逐步重建高分辨率图像，让每一步恢复的细节都可以单独观察。"
    },
    en: {
      role: "First author",
      description: "FDSR reconstructs a high-resolution image one frequency band at a time, making it easier to examine what each step recovers."
    }
  },
  {
    year: 2025,
    venue: "IEEE International Conference on Multimedia and Expo",
    ranking: "CCF B",
    title: "Semantic-guided Representation Learning for Multi-Label Recognition",
    authors: "R Zhang, H Qiao, P Xu, et al.",
    doi: "10.1109/ICME59968.2025.11209167",
    zh: {
      role: "第三作者",
      description: "利用语义信息引导视觉特征学习，让模型在同一张图像中识别多个类别。"
    },
    en: {
      role: "Third author",
      description: "The study uses semantic information to guide how a model learns visual features for recognizing multiple categories in one image."
    }
  },
  {
    year: 2024,
    venue: "IEEE/WIC International Conference on Web Intelligence and Intelligent Agent Technology",
    title: "Brain-Inspired Diagnostic Model for Lung Nodules",
    authors: "H Bao, G Wang, Q Liu, P Xu",
    doi: "10.1109/WI-IAT62293.2024.00024",
    zh: {
      role: "第四作者",
      description: "围绕肺结节影像分析，探索如何借鉴人脑的认知机制设计辅助诊断模型。"
    },
    en: {
      role: "Fourth author",
      description: "The study explores how principles of human cognition can inform the design of a model for computer-aided diagnosis of lung nodules."
    }
  },
  {
    year: 2023, month: 10,
    venue: "KSII Transactions on Internet and Information Systems",
    issue: "17(10), 2643–2657",
    casZone: 4,
    title: "Geometric and Semantic Improvement for Unbiased Scene Graph Generation",
    authors: "R Zhang, P Xu, K Kang, Y Yang",
    doi: "10.3837/tiis.2023.10.003",
    zh: {
      role: "第二作者",
      description: "在无偏场景图生成中，GSI 结合物体间的几何关系和语义信息，通过类别平衡损失改善对少见关系的识别。"
    },
    en: {
      role: "Second author",
      description: "GSI combines geometric and semantic cues with a class-balanced loss to improve recall for rare relationships in scene graphs."
    }
  },
  {
    year: 2023, month: 9,
    issue: "35(9), 1395–1404",
    doi: "10.3724/SP.J.1089.2023.19608",
    ranking: "CCF T1",
    zh: {
      title: "条带池化注意力的实时语义分割算法",
      venue: "计算机辅助设计与图形学学报",
      authors: "吕佳、孙亚南、许鹏程",
      role: "第三作者",
      description: "融合多尺度特征，用水平条带池化捕捉远距离关联，降低实时语义分割的计算开销。"
    },
    en: {
      title: "Stripe Pooling Attention for Real-Time Semantic Segmentation",
      venue: "Journal of Computer-Aided Design & Computer Graphics",
      authors: "J Lyu, Y Sun, P Xu",
      role: "Third author",
      description: "The model combines multi-scale features with horizontal stripe pooling to capture long-range context efficiently in real-time semantic segmentation."
    }
  },
  {
    year: 2023, month: 4,
    issue: "17(4), 879–891",
    doi: "10.3778/j.issn.1673-9418.2107136",
    ranking: "CCF T2",
    zh: {
      title: "多尺度自适应上采样的图像超分辨率重建算法",
      venue: "计算机科学与探索",
      authors: "吕佳、许鹏程",
      role: "第二作者（导师第一作者）",
      description: "将多尺度特征融合与自适应上采样结合，让同一模型支持整数和非整数倍放大，无需为每个放大倍数分别训练。"
    },
    en: {
      title: "Image Super-resolution Reconstruction Algorithm Based on Multi-scale Adaptive Upsampling",
      venue: "Journal of Frontiers of Computer Science and Technology",
      authors: "J Lyu, P Xu",
      role: "Second author (advisor first)",
      description: "Multi-scale feature fusion and adaptive upsampling let a single model handle integer and fractional scale factors without retraining for each scale."
    }
  },
  {
    year: 2023, month: 3,
    issue: "43(3), 943–948",
    doi: "10.11772/j.issn.1001-9081.2022020218",
    ranking: "CCF T2",
    zh: {
      title: "面向民国档案印章分割的改进U-Net",
      venue: "计算机应用",
      authors: "杨有、张汝荟、许鹏程、康慷、翟浩",
      role: "第三作者",
      description: "UNet-S 结合多尺度残差模块和深度可分离卷积，从噪声较多、印章与文字重叠的民国档案中分割印章。"
    },
    en: {
      title: "Improved U-Net for seal segmentation of Republican archives",
      venue: "Journal of Computer Applications",
      authors: "Y Yang, R Zhang, P Xu, K Kang, H Zhai",
      role: "Third author",
      description: "UNet-S uses multi-scale residual blocks and depthwise separable convolutions to isolate seals in noisy archival scans, even where stamps overlap text."
    }
  },
  {
    id: "real-image-sr",
    year: 2023, month: 2,
    issue: "34(2), 120–131",
    zh: {
      title: "多尺度残差特征融合的轻量级真实图像超分辨率重建",
      venue: "光电子·激光",
      authors: "吕佳、许鹏程",
      role: "第二作者",
      description: "融合多个尺度的残差特征，利用轻量级网络重建真实低分辨率图像中的细节。"
    },
    en: {
      title: "Lightweight real-world image super-resolution reconstruction based on multi-scale residual feature aggregation",
      venue: "Journal of Optoelectronics·Laser",
      authors: "J Lyu, P Xu",
      role: "Second author",
      description: "A lightweight network aggregates residual features at multiple scales to recover fine details in real-world low-resolution images."
    }
  }
].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)
  || b.year - a.year || (b.month || 0) - (a.month || 0));

function papersFor(lang) {
  return papers.map(({ zh, en, ...shared }) => ({
    ...shared,
    ...(lang === "zh" ? zh : en),
    citationLang: lang === "zh" && zh.title ? "zh-CN" : "en"
  }));
}

const inventorNames = {
  "吕佳": "Jia Lyu", "许鹏程": "Pengcheng Xu", "张汝荟": "Ruhui Zhang",
  "张汝萃": "Rucui Zhang", "杨有": "You Yang", "康慷": "Kang Kang",
  "翟浩": "Hao Zhai", "刘彦伯": "Yanbo Liu"
};
const cqnu = { zh: "重庆师范大学", en: "Chongqing Normal University" };
const patents = [
  {
    number: "CN114187174B", granted: "2026-04-17", holder: cqnu,
    citedPaper: "real-image-sr",
    inventors: ["吕佳", "许鹏程"],
    zh: {
      title: "基于多尺度残差特征融合的图像超分辨率重建方法",
      description: "用深度可分离卷积提取不同尺度的特征，结合残差融合与通道、空间注意力，以轻量级网络恢复真实图像的细节。"
    },
    en: {
      title: "Image Super-Resolution Reconstruction Using Multi-Scale Residual Feature Fusion",
      description: "A lightweight network uses depthwise separable convolutions to extract features at several scales. It fuses residual features and applies attention across channels and spatial locations to recover fine details in real-world images."
    }
  },
  {
    number: "CN116229463B", granted: "2025-12-19", holder: cqnu,
    inventors: ["张汝荟", "张汝萃", "许鹏程", "杨有"],
    zh: {
      title: "几何维度与语义维度增强在无偏场景图生成上的方法",
      description: "结合物体之间的几何关系和语义信息，利用谓词层级与类别平衡损失，减轻模型对高频关系的偏向。"
    },
    en: {
      title: "Unbiased Scene Graph Generation with Geometric and Semantic Enhancement",
      description: "The method combines geometric and semantic cues with a predicate hierarchy and a class-balanced loss to reduce bias toward common relationships in scene graphs."
    }
  },
  {
    number: "CN115205862B", granted: "2025-05-13", holder: cqnu, sourceLang: "en",
    inventors: ["杨有", "张汝荟", "许鹏程", "康慷", "翟浩", "刘彦伯"],
    zh: {
      title: "基于UNet-S网络结构模型的印章分割方法、装置和计算机设备",
      description: "UNet-S 通过多尺度深度可分离残差模块融合语义和边缘信息，从含有噪声的民国档案图像中分割印章。"
    },
    en: {
      title: "Method, Apparatus and Computer Equipment for Seal Segmentation Using UNet-S",
      description: "UNet-S combines semantic and edge information in multi-scale residual blocks with depthwise separable convolutions to isolate seal impressions in scans of Republican-era Chinese archives."
    }
  },
  {
    number: "CN113298716B", granted: "2023-09-12", holder: cqnu,
    inventors: ["吕佳", "许鹏程"],
    zh: {
      title: "基于卷积神经网络的图像超分辨率重建方法",
      description: "用多尺度通道注意力提取图像特征，结合亚像素上采样与双三次插值，在不同放大倍数下恢复边缘等高频细节。"
    },
    en: {
      title: "Image Super-Resolution Reconstruction Using a Convolutional Neural Network",
      description: "Multi-scale channel attention extracts image features. Subpixel upsampling and bicubic interpolation then recover edges and other high-frequency details at different magnifications."
    }
  }
].sort((a, b) => b.granted.localeCompare(a.granted));

function patentsFor(lang) {
  const format = new Intl.DateTimeFormat(lang === "zh" ? "zh-CN" : "en-US", {
    dateStyle: "long", timeZone: "UTC"
  });
  return patents.map(item => ({
    ...item[lang],
    number: item.number,
    url: `https://patents.google.com/patent/${item.number}/${item.sourceLang || "zh"}`,
    citedPaper: item.citedPaper,
    granted: item.granted,
    date: format.format(new Date(item.granted)),
    holder: item.holder[lang],
    inventors: item.inventors.map(name => lang === "zh" ? name : inventorNames[name]),
    rank: item.inventors.indexOf("许鹏程") + 1
  }));
}

const grants = [
  {
    number: "BYJS202402", start: 2024,
    zh: {
      title: "面向医学影像的脑认知启发下的可解释深度学习模型研究",
      program: "重庆邮电大学校级项目",
      role: "主持"
    },
    en: {
      title: "Brain-Inspired Interpretable Deep Learning Models for Medical Imaging",
      program: "University Research Grant, Chongqing University of Posts and Telecommunications",
      role: "Principal Investigator"
    }
  },
  {
    number: "62576063", start: 2025,
    zh: {
      title: "人机思维对齐下多粒度知识空间驱动的模块化深度学习方法研究",
      program: "国家自然科学基金面上项目",
      role: "参研"
    },
    en: {
      title: "Modular Deep Learning Driven by Multi-Granularity Knowledge Spaces for Human–Machine Cognitive Alignment",
      program: "General Program, National Natural Science Foundation of China",
      role: "Research Team Member"
    }
  },
  {
    number: "61936001", start: 2022, end: 2024,
    zh: {
      title: "概念嵌入：基于概念森林的深度表达学习可解释研究",
      program: "国家自然科学基金重点项目",
      role: "参研",
      description: "研究如何用概念森林组织概念，解释深度网络学习到的特征。"
    },
    en: {
      title: "Concept Embedding: Interpreting Deep Representation Learning with Concept Forests",
      program: "Key Program, National Natural Science Foundation of China",
      role: "Research Team Member",
      description: "The project explored how organizing concepts into forests can help explain the features learned by deep networks."
    }
  }
];

function grantsFor(lang) {
  const present = lang === "zh" ? "至今" : "Present";
  return grants.map(item => ({
    number: item.number,
    period: `${item.start} – ${item.end ?? present}`,
    ...item[lang]
  }));
}

const honors = [
  {
    year: "2022–2026",
    zh: { title: "研究生奖学金", detail: "一等奖 1 次、二等奖 1 次、三等奖 2 次" },
    en: { title: "Graduate Scholarships", detail: "One first-class, one second-class and two third-class scholarships" }
  },
  {
    year: "2024",
    zh: { title: "高水平成果资助", detail: "重庆邮电大学" },
    en: { title: "Research Achievement Funding", detail: "Chongqing University of Posts and Telecommunications" }
  },
  {
    year: "2022",
    zh: { title: "校级优秀硕士论文", detail: "重庆师范大学" },
    en: { title: "Outstanding Master’s Thesis", detail: "University-level award, Chongqing Normal University" }
  },
  {
    year: "2021",
    zh: { title: "软件设计师（中级）", detail: "计算机技术与软件专业技术资格（中级）" },
    en: { title: "Software Designer", detail: "National Computer Technology and Software Qualification, Intermediate Level" }
  },
  {
    year: "2021",
    zh: { title: "大学英语六级", detail: "通过全国大学英语六级考试（CET-6）" },
    en: { title: "College English Test", detail: "Passed Band 6 (CET-6)" }
  },
  {
    year: "2019",
    zh: { title: "程序员（初级）", detail: "计算机技术与软件专业技术资格（初级）" },
    en: { title: "Programmer", detail: "National Computer Technology and Software Qualification, Junior Level" }
  },
  {
    year: "2018",
    zh: { title: "蓝桥杯省赛三等奖", detail: "蓝桥杯全国软件和信息技术专业人才大赛" },
    en: { title: "Lanqiao Cup", detail: "Third prize in the provincial round" }
  }
];

function honorsFor(lang) {
  return honors.map(item => ({ year: item.year, ...item[lang] }));
}

window.profile = {
  zh: {
    bio: [
      "我在重庆邮电大学攻读计算机科学与技术博士学位。我想弄清楚，视觉模型如何从低分辨率图像中恢复细节，又依据哪些特征识别医学影像。",
      "我用 PyTorch 实现模型，用消融实验和可视化分析各模块的作用。我也维护实验室的多 GPU 服务器，参与开发和部署了 NebulaGrid。"
    ],
    education: [
      { period: "2022.09 – 至今", school: "重庆邮电大学", degree: "计算机科学与技术 · 博士在读" },
      { period: "2019.09 – 2022.06", school: "重庆师范大学", degree: "计算机技术 · 硕士" },
      { period: "2015.09 – 2019.06", school: "东南大学成贤学院", degree: "软件工程 · 本科" }
    ],
    directions: [
      {
        title: "图像超分辨率与可解释性",
        description: "从频率分解入手，研究模型如何逐步重建图像，分析不同频段对轮廓和纹理恢复的贡献。"
      },
      {
        title: "视觉 Transformer 与动态计算",
        description: "探索轻量化网络和混合专家模型，研究如何根据输入内容分配计算量，减少冗余计算。"
      },
      {
        title: "医学影像识别",
        description: "借鉴人脑处理视觉信息的方式，研究模型如何结合局部细节与整体结构，并解释其识别依据。"
      }
    ],
    publications: papersFor("zh"),
    patents: patentsFor("zh"),
    grants: grantsFor("zh"),
    engineering: [
      {
        title: "NebulaGrid",
        role: "核心开发 · 已部署并开源",
        description: "为实验室的多台 GPU 服务器开发统一的 Web 管理平台，接入共享存储，支持节点监控、用户与文件管理、环境检查、任务管理与日志查看。部署后根据使用反馈持续改进交互。",
        tags: ["GPU 调度", "组内共享", "任务管理", "用量统计"],
        work: "nebulagrid",
        url: "https://github.com/ZnsNgk/NebulaGrid"
      },
      {
        title: "局域网大模型推理服务",
        role: "个人实践",
        description: "用 llama.cpp 在本地部署 Qwen 模型，调试 GPU 卸载、KV 缓存、长上下文和多用户并发配置。设计了支持账户管理和会话历史的离线 Web 界面。",
        tags: ["llama.cpp", "Qwen", "GGUF", "WSL", "SQLite"],
        url: ""
      },
      {
        title: "科研计算平台与 GPU 服务器",
        role: "长期运维",
        description: "维护多 GPU 训练环境，排查驱动、显存、功耗与硬件故障，参与解决共享存储、磁盘阵列、网络和跨系统权限问题。",
        tags: ["Linux", "Windows Server", "CUDA", "NFS", "Samba", "RAID"],
        url: ""
      }
    ],
    skills: [
      { title: "深度学习", items: ["PyTorch", "timm", "AMP", "DDP / torchrun", "ViT", "MoE"] },
      { title: "后端开发", items: ["Python", "Flask", "SQLite", "Paramiko", "Waitress", "REST API", "Git"] },
      { title: "系统与部署", items: ["Linux", "WSL", "CUDA", "多 GPU 训练", "NFS / Samba", "RAID"] },
      { title: "大模型推理", items: ["llama.cpp", "GGUF", "Qwen", "显存与 KV 缓存规划", "长上下文与并发配置"] },
      { title: "科研方法与工具", items: ["论文复现", "实验设计与消融", "Matplotlib", "LaTeX", "英文论文写作与投稿"] }
    ],
    honors: honorsFor("zh")
  },
  en: {
    bio: [
      "I’m a PhD student in Computer Science and Technology at Chongqing University of Posts and Telecommunications. I study how vision models recover detail from low-resolution images and which features they rely on to interpret medical images.",
      "I build models in PyTorch and use ablation studies and visualizations to understand what each component does. I also maintain our lab’s multi-GPU servers and helped develop and deploy NebulaGrid, our open-source computing platform."
    ],
    education: [
      { period: "Sep 2022 – Present", school: "Chongqing University of Posts and Telecommunications", degree: "PhD student in Computer Science and Technology" },
      { period: "Sep 2019 – Jun 2022", school: "Chongqing Normal University", degree: "Master’s in Computer Technology" },
      { period: "Sep 2015 – Jun 2019", school: "Chengxian College, Southeast University", degree: "Bachelor’s in Software Engineering" }
    ],
    directions: [
      {
        title: "Interpretable Image Super-Resolution",
        description: "I study how models reconstruct images step by step and how different frequency bands contribute to the recovery of contours and textures."
      },
      {
        title: "Vision Transformers and Dynamic Computation",
        description: "I explore lightweight networks and mixtures of experts that adapt computation to the input to avoid redundant work."
      },
      {
        title: "Medical Image Recognition",
        description: "Drawing on human visual perception, I investigate how models combine local details with global structure and how to explain their predictions."
      }
    ],
    publications: papersFor("en"),
    patents: patentsFor("en"),
    grants: grantsFor("en"),
    engineering: [
      {
        title: "NebulaGrid",
        role: "Core developer · Deployed and open source",
        description: "I helped build a web platform for our lab’s GPU servers and shared storage. It brings node monitoring, user and file management, environment checks, job management and logs into one interface. I refined the interface based on feedback after deployment.",
        tags: ["GPU scheduling", "Group sharing", "Job management", "Usage reports"],
        work: "nebulagrid",
        url: "https://github.com/ZnsNgk/NebulaGrid"
      },
      {
        title: "Local LLM Inference Service",
        role: "Personal project",
        description: "I deployed Qwen models with llama.cpp on a local network and tuned GPU offloading, KV cache usage, context length and concurrency. I also designed an offline web interface with user accounts and conversation history.",
        tags: ["llama.cpp", "Qwen", "GGUF", "WSL", "SQLite"],
        url: ""
      },
      {
        title: "Research Computing and GPU Servers",
        role: "Systems administration",
        description: "I maintain multi-GPU training environments and troubleshoot driver, memory, power and hardware issues. I also help resolve problems with shared storage, disk arrays, networking and access permissions across operating systems.",
        tags: ["Linux", "Windows Server", "CUDA", "NFS", "Samba", "RAID"],
        url: ""
      }
    ],
    skills: [
      { title: "Deep Learning", items: ["PyTorch", "timm", "AMP", "DDP / torchrun", "ViT", "MoE"] },
      { title: "Backend Development", items: ["Python", "Flask", "SQLite", "Paramiko", "Waitress", "REST API", "Git"] },
      { title: "Systems and Deployment", items: ["Linux", "WSL", "CUDA", "Multi-GPU training", "NFS / Samba", "RAID"] },
      { title: "LLM Inference", items: ["llama.cpp", "GGUF", "Qwen", "GPU memory and KV cache planning", "Long contexts and concurrency"] },
      { title: "Research Methods and Tools", items: ["Reproducing research", "Experiment design and ablation studies", "Matplotlib", "LaTeX", "Academic writing and submission in English"] }
    ],
    honors: honorsFor("en")
  }
};
