/* ==========================================
   QUIZ SCRIPT ĐA NĂNG - BẢN HOÀN CHỈNH
========================================== */

let activeQuestions = []; 
let current = 0;
let selectedAnswers = [];
let answered = false;
let startIndex = 0; 

const originalQuizCardHTML = document.getElementById("quizCard").innerHTML;
const selectionCard = document.getElementById("selectionCard");
const quizCard = document.getElementById("quizCard");

// --- 1. HÀM TRỘN NGẪU NHIÊN CÂU HỎI (Thuật toán Fisher-Yates) ---
function shuffleArray(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
}

// --- 2. HÀM BẮT ĐẦU VÀ XÁO TRỘN THEO TỪNG PHẦN ---
function startQuizSection(sectionNum) {
    // Cắt lấy danh sách câu hỏi gốc của từng phần
    if (sectionNum === 1) { activeQuestions = questions.slice(0, 30); startIndex = 0; }
    else if (sectionNum === 2) { activeQuestions = questions.slice(30, 60); startIndex = 30; }
    else if (sectionNum === 3) { activeQuestions = questions.slice(60, 102); startIndex = 60; }
    else if (sectionNum === 4) { activeQuestions = questions.slice(102); startIndex = 102; }

    // Xáo trộn ngẫu nhiên các câu hỏi trong phần được chọn
    activeQuestions = shuffleArray([...activeQuestions]);

    selectionCard.style.display = "none";
    quizCard.style.display = "block";
    current = 0;
    
    bindDOMElements();
    document.getElementById("totalQuestion").innerText = activeQuestions.length;
    loadQuestion();
}

function bindDOMElements() {
    window.questionTitle = document.getElementById("questionTitle");
    window.answersDiv = document.getElementById("answers");
    window.quizWorkspace = document.getElementById("quizWorkspace");
    window.nextBtn = document.getElementById("nextBtn");
    window.checkBtn = document.getElementById("checkBtn");
    window.progressFill = document.getElementById("progressFill");
    window.currentQuestion = document.getElementById("currentQuestion");
}

function backToMenu() {
    quizCard.style.display = "none";
    selectionCard.style.display = "block";
    quizCard.innerHTML = originalQuizCardHTML;
}

function updateProgress(){
    currentQuestion.innerText = current + 1;
    progressFill.style.width = ((current + 1) / activeQuestions.length) * 100 + "%";
}

// --- 3. HÀM THÔNG BÁO LỖI TRÊN GIAO DIỆN (THAY ALERT TRÌNH DUYỆT) ---
function showValidationMessage(message) {
    let msgEl = document.getElementById("validationMessage");
    if (!msgEl) {
        msgEl = document.createElement("div");
        msgEl.id = "validationMessage";
        msgEl.style.color = "#ef4444";
        msgEl.style.fontWeight = "600";
        msgEl.style.marginTop = "15px";
        msgEl.style.textAlign = "center";
        msgEl.style.fontSize = "15px";
        let bottomDiv = document.querySelector(".bottom");
        bottomDiv.parentNode.insertBefore(msgEl, bottomDiv);
    }
    msgEl.innerText = message;
    msgEl.style.display = "block";
    
    // Tự động ẩn thông báo sau 3 giây
    setTimeout(() => {
        msgEl.style.display = "none";
    }, 3000);
}

// --- 4. HÀM TẢI CÂU HỎI LÊN GIAO DIỆN ---
function loadQuestion(){
    answered = false;
    selectedAnswers = [];
    nextBtn.style.display = "none";
    checkBtn.style.display = "none";
    answersDiv.innerHTML = "";
    quizWorkspace.innerHTML = "";
    
    const oldMsg = document.getElementById("validationMessage");
    if(oldMsg) oldMsg.style.display = "none";
    
    updateProgress();
    const q = activeQuestions[current];
    questionTitle.innerHTML = "<b>Câu " + (startIndex + current + 1) + ":</b><br><br>" + (q.type ? "Đọc kỹ yêu cầu và hoàn thành:" : q.question);

    // Gợi ý số lượng đáp án cho câu chọn nhiều đáp án đúng
    if(!q.type && q.correct.length > 1) {
        let hint = document.createElement("div");
        hint.style.color = "#2563eb";
        hint.style.fontSize = "14px";
        hint.style.fontWeight = "600";
        hint.style.marginBottom = "15px";
        hint.innerText = `(Chọn đúng ${q.correct.length} đáp án)`;
        answersDiv.appendChild(hint);
    }

    // DẠNG KÉO THẢ (DRAG & DROP)
    if (q.type === "drag_drop") {
        checkBtn.style.display = "inline-block";
        
        let textContainer = document.createElement("div");
        textContainer.style.styleText = "margin-bottom: 25px; line-height: 2;";
        
        let blankIndex = 0;
        q.blanks.forEach((text) => {
            let item = document.createElement("div");
            item.style.cssText = "margin-bottom: 12px; font-size: 18px;";
            
            let parts = text.split("[blank]");
            let htmlStr = "";
            parts.forEach((part, idx) => {
                htmlStr += part;
                if (idx < parts.length - 1) {
                    htmlStr += `<span class="drop-zone" data-blank-id="${blankIndex}" style="display:inline-block; min-width:140px; height:30px; border-bottom:2px dashed #2563eb; margin:0 8px; vertical-align:middle; text-align:center; color:#2563eb; font-weight:bold; transition: 0.3s;">Thả vào đây</span>`;
                    blankIndex++;
                }
            });
            item.innerHTML = htmlStr;
            textContainer.appendChild(item);
        });
        quizWorkspace.appendChild(textContainer);

        let wordsContainer = document.createElement("div");
        wordsContainer.style.cssText = "display: flex; flex-wrap: wrap; gap: 10px; padding: 15px; background: #f3f4f6; border-radius: 8px;";
        
        q.dragWords.forEach((word) => {
            let wordSpan = document.createElement("span");
            wordSpan.innerText = word;
            wordSpan.style.cssText = "padding: 6px 14px; background: white; border: 1px solid #d1d5db; border-radius: 6px; cursor: pointer; font-weight: 500;";
            
            wordSpan.onclick = () => {
                if (answered) return;
                let emptyZone = document.querySelector(".drop-zone:not([data-word])");
                if (emptyZone) {
                    emptyZone.innerText = word;
                    emptyZone.setAttribute("data-word", word);
                    emptyZone.style.borderBottom = "2px solid #2563eb";
                    emptyZone.style.color = "#2563eb";
                }
            };
            wordsContainer.appendChild(wordSpan);
        });
        
        let resetBtn = document.createElement("button");
        resetBtn.innerText = "Xóa làm lại ô trống";
        resetBtn.className = "btn blue";
        resetBtn.style.cssText = "padding: 6px 12px; font-size: 14px; margin-top: 10px;";
        resetBtn.onclick = () => {
            document.querySelectorAll(".drop-zone").forEach(zone => {
                zone.innerText = "Thả vào đây";
                zone.removeAttribute("data-word");
                zone.style.color = "#2563eb";
            });
        };
        
        quizWorkspace.appendChild(wordsContainer);
        quizWorkspace.appendChild(resetBtn);
    } 
    // DẠNG ĐÚNG / SAI (TRUE / FALSE GROUP)
    else if (q.type === "true_false_group") {
        checkBtn.style.display = "inline-block";
        let table = document.createElement("table");
        table.style.cssText = "width: 100%; border-collapse: collapse; margin-bottom: 20px;";
        
        q.statements.forEach((st, idx) => {
            let row = document.createElement("tr");
            row.style.cssText = "border-bottom: 1px solid #e5e7eb; transition: background-color 0.3s;";
            row.id = `tf_row_${idx}`;
            
            let tdText = document.createElement("td");
            tdText.innerText = st.text;
            tdText.style.cssText = "padding: 12px 8px; font-size: 16px;";
            
            let tdSelect = document.createElement("td");
            tdSelect.style.cssText = "text-align: right; white-space: nowrap;";
            
            tdSelect.innerHTML = `
                <label style="margin-right:15px; cursor:pointer;"><input type="radio" name="tf_${idx}" value="Đúng"> Đúng</label>
                <label style="cursor:pointer;"><input type="radio" name="tf_${idx}" value="Sai"> Sai</label>
            `;
            
            tdSelect.querySelectorAll("input").forEach(radio => {
                radio.onchange = () => { row.style.backgroundColor = "transparent"; }
            });
            
            row.appendChild(tdText);
            row.appendChild(tdSelect);
            table.appendChild(row);
        });
        quizWorkspace.appendChild(table);
    } 
    // DẠNG TRẮC NGHIỆM TRUYỀN THỐNG
    else {
        if(q.correct.length > 1){
            checkBtn.style.display = "inline-block";
        }
        q.answers.forEach((text, index) => {
            const btn = document.createElement("button");
            btn.className = "answer";
            btn.innerHTML = "<b>" + String.fromCharCode(65 + index) + ".</b> " + text;
            btn.dataset.index = index;
            btn.onclick = () => chooseAnswer(btn, index);
            answersDiv.appendChild(btn);
        });
    }
}

// --- 5. HÀM CHỌN ĐÁP ÁN TRẮC NGHIỆM TRUYỀN THỐNG ---
function chooseAnswer(btn, index){
    if(answered) return;
    const q = activeQuestions[current];
    
    // Câu 1 đáp án duy nhất
    if(q.correct.length === 1){
        if(index === q.correct[0]){
            btn.classList.add("correct");
            document.querySelectorAll(".answer").forEach(x => x.classList.add("lock"));
            answered = true;
            nextBtn.style.display = "inline-block";
        } else {
            btn.classList.add("wrong");
            btn.classList.add("lock");
            setTimeout(() => { btn.classList.remove("wrong", "lock"); }, 800);
        }
        return;
    }
    
    // Câu nhiều đáp án
    if(selectedAnswers.includes(index)){
        selectedAnswers = selectedAnswers.filter(x => x !== index);
        btn.style.borderColor = "#d1d5db"; btn.style.background = "white"; btn.style.color = "#111";
    } else {
        selectedAnswers.push(index);
        btn.style.borderColor = "#2563eb"; btn.style.background = "#dbeafe";
    }
}

// Lắng nghe sự kiện nhấn nút Kiểm tra
document.addEventListener('click', function(e) {
    if(e.target && e.target.id == 'checkBtn') { runCheckLogic(); }
});

// --- 6. LOGIC KIỂM TRA ĐÁP ÁN (NÚT CHECK) ---
function runCheckLogic() {
    if(answered) return;
    const q = activeQuestions[current];
    
    // Check Kéo thả
    if (q.type === "drag_drop") {
        let zones = document.querySelectorAll(".drop-zone");
        let allFilled = true;
        zones.forEach(z => { if(!z.getAttribute("data-word")) allFilled = false; });
        if(!allFilled) { showValidationMessage("Vui lòng điền đủ tất cả các ô trống!"); return; }
        
        let correctCount = 0;
        zones.forEach((z, idx) => {
            if (z.getAttribute("data-word") === q.correct[idx]) {
                z.style.color = "#16a34a";
                correctCount++;
            } else {
                z.style.color = "#ef4444";
            }
        });
        if (correctCount === q.correct.length) {
            answered = true;
            checkBtn.style.display = "none";
            nextBtn.style.display = "inline-block";
        } else {
            showValidationMessage("Có ô điền chưa chính xác. Chữ sai hiển thị màu đỏ!");
        }
    } 
    // Check Đúng / Sai theo dòng
    else if (q.type === "true_false_group") {
        let allChecked = true;
        let correctCount = 0;
        
        for (let i = 0; i < q.statements.length; i++) {
            let radio = document.querySelector(`input[name="tf_${i}"]:checked`);
            let row = document.getElementById(`tf_row_${i}`);
            
            if (!radio) {
                row.style.backgroundColor = "#fee2e2";
                allChecked = false;
            } else if (radio.value === q.statements[i].correct) {
                row.style.backgroundColor = "transparent";
                correctCount++;
            } else {
                row.style.backgroundColor = "#fee2e2";
            }
        }
        if (!allChecked) { showValidationMessage("Vui lòng chọn đầy đủ Đúng/Sai cho tất cả các câu!"); return; }
        
        if (correctCount === q.statements.length) {
            answered = true;
            checkBtn.style.display = "none";
            nextBtn.style.display = "inline-block";
        } else {
            showValidationMessage("Có câu trả lời chưa đúng. Dòng sai đã được tô màu nền đỏ!");
        }
    } 
    // Check Trắc nghiệm nhiều đáp án
    else {
        const buttons = document.querySelectorAll(".answer");
        
        // Kiểm tra thừa/thiếu số lượng đáp án được chọn
        if(selectedAnswers.length !== q.correct.length){
            showValidationMessage(`Vui lòng chọn đúng ${q.correct.length} đáp án.`); 
            return;
        }
        
        let ok = true;
        buttons.forEach((btn, i) => {
            const choose = selectedAnswers.includes(i);
            const correct = q.correct.includes(i);
            if(choose && correct) {
                btn.classList.add("correct");
            } else if(choose && !correct) { 
                btn.classList.add("wrong"); 
                ok = false; 
            } else if(!choose && correct) {
                ok = false; 
            }
        });
        
        if(ok){
            answered = true;
            buttons.forEach(x => x.classList.add("lock"));
            checkBtn.style.display = "none";
            nextBtn.style.display = "inline-block";
        } else {
            showValidationMessage("Lựa chọn chưa chính xác, hãy thử lại!");
            setTimeout(() => {
                selectedAnswers = [];
                buttons.forEach((btn) => {
                    btn.classList.remove("wrong", "correct");
                    btn.style.background = "white"; btn.style.color = "#111"; btn.style.borderColor = "#d1d5db";
                });
            }, 1200);
        }
    }
}

// Lắng nghe sự kiện nhấn nút Tiếp theo
document.addEventListener('click', function(e) {
    if(e.target && e.target.id == 'nextBtn') {
        current++;
        if(current >= activeQuestions.length){
            quizCard.innerHTML = `
                <div style="text-align:center;padding:50px">
                    <h1 style="color:#16a34a; font-size: 32px; font-weight:700;">🎉 Hoàn thành!</h1>
                    <br>
                    <h2 style="font-size: 20px; color:#1f2937;">Bạn đã làm xong phần trắc nghiệm này.</h2>
                    <br><br>
                    <button class="btn green" onclick="backToMenu()">Quay lại menu chọn phần</button>
                </div>
            `;
            return;
        }
        loadQuestion();
    }
});