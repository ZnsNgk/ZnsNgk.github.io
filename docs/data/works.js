// Each entry uses { slug, cover, zh: {title, description}, en: {title, description} }.
// The destination is works/<slug>/index.html. Cover paths are relative to works.html.
window.works = [
  {
    slug: "fdsr",
    cover: "works/fdsr/cover.webp",
    zh: {
      title: "FDSR · 让清晰有迹可循",
      description: "一张照片放大三倍，细密的纹理从哪里来？拖动对比图，走进神经网络的 32 步分频重建过程。"
    },
    en: {
      title: "FDSR · Clarity, step by step",
      description: "Where do fine textures come from at 3× magnification? Compare real images and explore 32 stages of frequency-based super-resolution."
    }
  },
  {
    slug: "nebulagrid",
    cover: "works/nebulagrid/cover.webp",
    zh: {
      title: "NebulaGrid · 实验室算力调度",
      description: "哪张 GPU 有空？跟随一次训练任务，看系统如何匹配资源，再试试课题组共享与用量统计。"
    },
    en: {
      title: "NebulaGrid · Shared lab GPUs",
      description: "Follow a training job from the queue to a free GPU. Try sharing resources across groups and explore usage over time."
    }
  },
  {
    slug: "autorunner",
    cover: "works/autorunner/cover.webp",
    zh: {
      title: "AutoRunner · 单机实验队列",
      description: "合上电脑，云端的实验还在跑。拖动时间轴，看一张 GPU 如何在一夜间接力跑完三组训练。"
    },
    en: {
      title: "AutoRunner · Overnight jobs",
      description: "Close your laptop while your cloud server keeps working. Scrub through a night of three training runs on one GPU."
    }
  },
  {
    slug: "cnn",
    cover: "works/cnn/cover.webp",
    zh: {
      title: "Inside CNN · 卷积网络如何识图",
      description: "写一个数字，选一张猫或狗的照片。移动卷积核，看看网络怎样提取特征、做出判断。"
    },
    en: {
      title: "Inside CNN · How networks see",
      description: "Draw a digit and pick a pet. Explore convolution, pooling and residual connections in two interactive lessons."
    }
  }
];
