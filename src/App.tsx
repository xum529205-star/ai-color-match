import React, { useState } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { CameraApp } from './components/CameraApp';
import { GalleryApp } from './components/GalleryApp';

export interface CustomSlot {
  id: string;
  name: string;
  image: string;
}

export default function App() {
  const [currentApp, setCurrentApp] = useState<'home' | 'camera' | 'gallery'>('home');
  const [galleryInitialImage, setGalleryInitialImage] = useState<string | null>(null);
  const [returnToCamera, setReturnToCamera] = useState(false);
  const [customSlots, setCustomSlots] = useState<CustomSlot[]>([]);

  const handleAddCustomSlot = (slot: CustomSlot) => {
    setCustomSlots(prev => {
      const newSlots = [...prev, slot];
      if (newSlots.length > 6) return newSlots.slice(newSlots.length - 6);
      return newSlots;
    });
  };

  const handleRenameCustomSlot = (id: string, newName: string) => {
    setCustomSlots(prev => prev.map(s => s.id === id ? { ...s, name: newName } : s));
  };

  const handleDeleteCustomSlot = (id: string) => {
    setCustomSlots(prev => prev.filter(s => s.id !== id));
  };

  const handleReorderCustomSlot = (id: string, direction: 'left' | 'right') => {
    setCustomSlots(prev => {
      const idx = prev.findIndex(s => s.id === id);
      if (idx < 0) return prev;
      const newSlots = [...prev];
      if (direction === 'left' && idx > 0) {
        [newSlots[idx - 1], newSlots[idx]] = [newSlots[idx], newSlots[idx - 1]];
      } else if (direction === 'right' && idx < prev.length - 1) {
        [newSlots[idx], newSlots[idx + 1]] = [newSlots[idx + 1], newSlots[idx]];
      }
      return newSlots;
    });
  };

  const handleOpenGalleryFromCamera = (img: string) => {
    setGalleryInitialImage(img);
    setReturnToCamera(true);
    setCurrentApp('gallery');
  };

  const handleExitGallery = () => {
    if (returnToCamera) {
      setCurrentApp('camera');
      setReturnToCamera(false);
    } else {
      setCurrentApp('home');
    }
    setGalleryInitialImage(null);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-4 md:p-8 gap-8 font-sans">
      {/* Left: Mobile Demo */}
      <div className="relative w-full max-w-[400px] h-[850px] bg-black rounded-[3rem] border-[12px] border-neutral-900 shadow-2xl overflow-hidden shrink-0">
        {/* Dynamic App Content */}
        {currentApp === 'home' && <HomeScreen onLaunch={setCurrentApp} />}
        {currentApp === 'camera' && (
          <CameraApp 
            onExit={() => setCurrentApp('home')} 
            onOpenGallery={handleOpenGalleryFromCamera}
            customSlots={customSlots}
            onAddSlot={handleAddCustomSlot}
            onRenameSlot={handleRenameCustomSlot}
            onDeleteSlot={handleDeleteCustomSlot}
            onReorderSlot={handleReorderCustomSlot}
          />
        )}
        {currentApp === 'gallery' && (
          <GalleryApp 
            onExit={handleExitGallery} 
            initialImage={galleryInitialImage}
            customSlots={customSlots}
            onAddSlot={handleAddCustomSlot}
            onRenameSlot={handleRenameCustomSlot}
            onDeleteSlot={handleDeleteCustomSlot}
            onReorderSlot={handleReorderCustomSlot}
          />
        )}
        
        {/* Home Indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-1/3 h-1 bg-white/50 rounded-full z-50 pointer-events-none"></div>
      </div>

      {/* Right: PRD Document (hidden on small screens) */}
      <div className="hidden lg:block flex-1 max-w-2xl h-[850px] bg-neutral-900 rounded-3xl border border-white/10 p-8 overflow-y-auto">
        <div className="prose prose-invert prose-sm max-w-none">
          <h1>手机AI追色功能 产品开发文档 (PRD)</h1>
          
          <h2>1. 产品概述</h2>
          <p><strong>产品名称</strong>：手机AI追色 (AI Color Match)</p>
          <p><strong>目标人群</strong>：缺乏专业后期调色知识，但希望照片具有特定风格或电影感的普通手机用户（小白用户）。</p>
          <p><strong>核心痛点</strong>：用户看到好看的网图或电影截图，想要同款色调，但不会使用Lightroom等专业软件进行复杂的HSL、曲线调节。</p>
          <p><strong>解决方案</strong>：提供一键“AI追色”功能，用户只需上传目标风格图或选择预设模板，AI自动分析目标图的色彩分布和影调特征，并迁移到当前拍摄/选中的照片上。同时提供极简的二维调节盘，兼顾易用性与个性化。</p>

          <h2>2. 平台与架构</h2>
          <ul>
            <li><strong>当前阶段</strong>：Web端功能演示DEMO（React + Tailwind CSS）。</li>
            <li><strong>目标平台</strong>：Android 手机端（系统相机应用 & 系统图库应用）。</li>
            <li><strong>技术依赖</strong>：
              <ul>
                <li>客户端：Android CameraX / Camera2 API, OpenGL/Vulkan (用于实时滤镜渲染)。</li>
                <li>算法端：基于深度学习的色彩迁移算法（Color Transfer / Color Mapping），需在端侧NPU/GPU实时运行（如需相机预览实时生效，需控制在30fps以上，延迟&lt;33ms）。</li>
              </ul>
            </li>
          </ul>

          <h2>3. 功能详细定义</h2>

          <h3>3.1 相机端 (Camera App)</h3>
          <ul>
            <li><strong>入口</strong>：相机 -&gt; 照片模式 -&gt; 底部调色板图标 -&gt; “AI追色”专属面板。</li>
            <li><strong>功能面板</strong>：
              <ul>
                <li><strong>自定义上传 (Custom Style)</strong>：点击后调用系统相册（Picker），用户选择一张包含目标色调的图片。支持在右侧保存最多6个临时自定义槽位，并支持用户重命名。</li>
                <li><strong>预设模板 (Presets)</strong>：提供至少三套经典风格（如：赛博朋克、复古胶片、电影感）。</li>
              </ul>
            </li>
            <li><strong>预览与交互</strong>：
              <ul>
                <li><strong>自定义风格管理</strong>：支持长按自定义风格进行重命名、删除、左移/右移排序。</li>
                <li><strong>对比原图</strong>：在相机和图库编辑界面，按住右上角的“眼睛”图标可查看原图，松开恢复效果。</li>
                <li><strong>算法处理与动效</strong>：相机端处理约需4秒，图库端约需6秒。处理期间展示“提取色彩”到“映射色彩”的过渡动效（主题色块依次浮现），缓解用户等待焦虑，处理完成后再展示二维调色盘。</li>
                <li><strong>Live Photo 支持</strong>：顶部提供 Live Photo 开关，开启后追色效果同样适用于动态照片录制。</li>
                <li>选中风格后，相机实时预览画面叠加追色效果。</li>
                <li><strong>二维调色盘 (XY Pad)</strong>：
                  <ul>
                    <li>唤出方式：选中风格后在界面中心浮现。</li>
                    <li><strong>横轴 (X轴)</strong>：追色强度调节（0% - 100%）。控制目标色彩向原图迁移的程度。</li>
                    <li><strong>纵轴 (Y轴)</strong>：影调强度调节（0% - 100%）。控制对比度、明暗分布等光影特征的迁移程度。</li>
                  </ul>
                </li>
              </ul>
            </li>
            <li><strong>拍摄</strong>：点击快门按钮，应用当前追色参数生成最终照片并保存至图库。</li>
          </ul>

          <h3>3.2 图库端 (Gallery App)</h3>
          <ul>
            <li><strong>入口</strong>：图库 -&gt; 单图浏览 -&gt; 底部调色板图标 -&gt; “AI追色”。</li>
            <li><strong>功能面板</strong>：与相机端保持一致（自定义上传 + 预设模板）。</li>
            <li><strong>预览与交互</strong>：
              <ul>
                <li>静态图片实时渲染追色效果。</li>
                <li>提供相同的二维调色盘（横轴追色强度，纵轴影调强度）。</li>
              </ul>
            </li>
            <li><strong>保存</strong>：点击保存/导出，生成新图片或覆盖原图。</li>
          </ul>

          <h2>4. 交互流程图 (User Flow)</h2>
          <ol>
            <li>打开相机/图库 -&gt; 进入AI追色模式。</li>
            <li>选择风格源（相册选图 或 点击预设）。</li>
            <li>观察预览效果。</li>
            <li>拖拽二维调色盘微调（可选）。</li>
            <li>点击拍照/保存。</li>
            <li>相机端拍摄完成后，可点击左下角缩略图直接跳转至图库查看追色后的照片。</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
