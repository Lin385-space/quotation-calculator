# GitHub Pages 部署步骤

## 第一步：创建 GitHub 仓库

1. 打开 https://github.com/new
2. 仓库名填写：`报价器` (也可以用英文 `quotation-calculator`)
3. 选择 **Public**
4. 点击 **Create repository**

## 第二步：上传代码

由于没有安装 Git 命令，您有两个选择：

### 选项A：使用 GitHub 网页上传（推荐）

1. 在仓库页面点击 **uploading an existing file**
2. 将 `e:\test\报价器\报价器` 文件夹中的所有文件拖进去
3. 特别重要：将 `dist` 文件夹的内容上传，而不是整个项目文件夹
4. 提交更改

### 选项B：安装 Git 后上传

```bash
# 在项目目录初始化
cd e:\test\报价器\报价器
git init
git add .
git commit -m "first commit"

# 关联GitHub仓库（把下面改成你的仓库地址）
git remote add origin https://github.com/你的用户名/报价器.git
git push -u origin main
```

## 第三步：配置 GitHub Pages

1. 进入仓库页面 → Settings → Pages
2. **Source** 选择 **Deploy from a branch**
3. **Branch** 选择 **main** (或 master)，文件夹选 **/ (root)**
4. 点击 **Save**

## 第四步：访问网站

等待 1-2分钟后，访问：
```
https://你的用户名.github.io/报价器/
```

---

## 提示

- 如果仓库名用英文，网址就是 `https://你的用户名.github.io/quotation-calculator/`
- 第一次部署可能需要等待几分钟
