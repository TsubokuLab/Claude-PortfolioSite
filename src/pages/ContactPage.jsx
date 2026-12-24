import React from 'react';
import ScrollAnimation from '../components/animations/ScrollAnimation';
import { socialLinks, getSocial } from '../utils/social';
import './ContactPage.css';

const ContactPage = () => {

  const contactLinks = socialLinks.filter(link => !link.customIcon);

  return (
    <div className="contact-page">
      <div className="container">
        <ScrollAnimation type="fadeUp">
          <h1 className="page-title">Contact</h1>
          <p className="page-description">
            お仕事のご依頼やご質問など、お気軽にお問い合わせください。
            プロジェクトについてのご相談も歓迎します。
          </p>
        </ScrollAnimation>

        <div className="contact-content">
          <div className="contact-form-section">
            <ScrollAnimation type="fadeUp" delay={0.2}>
              <h2 className="section-title">お問い合わせ</h2>
              <p className="contact-status">現在、お問い合わせフォームは停止しています。XまたはInstagramのダイレクトメッセージからご連絡ください。</p>
              <div className="contact-direct-links">
                <a className="button primary" href={getSocial('X')} target="_blank" rel="noopener noreferrer">Xで連絡する ↗</a>
                <a className="button secondary" href={getSocial('Instagram')} target="_blank" rel="noopener noreferrer">Instagramで連絡する ↗</a>
              </div>
            </ScrollAnimation>
          </div>

          <div className="contact-info-section">
            <ScrollAnimation type="fadeUp" delay={0.3}>
              <h2 className="section-title">連絡先情報</h2>
              
              <div className="contact-details">

                
                <div className="contact-item">
                  <div className="contact-icon">📍</div>
                  <div className="contact-text">
                    <h3>拠点</h3>
                    <p>Tokyo, Japan</p>
                  </div>
                </div>
              </div>
              
              <div className="social-links">
                <h3>SNS</h3>
                <div className="social-icons">
                  {contactLinks.map(social => (
                    <a 
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-icon"
                      style={{ '--social-color': social.color }}
                    >
                      <i className={`fa-brands ${social.icon}`} aria-hidden="true"></i>
                      <span className="social-icon-name">{social.name}</span>
                    </a>
                  ))}
                </div>
              </div>
            </ScrollAnimation>
          </div>
        </div>
        
        <div className="faq-section">
          <ScrollAnimation type="fadeUp" delay={0.4}>
            <h2 className="section-title">よくあるご質問</h2>
            <div className="faq-list">
              <div className="faq-item">
                <h3 className="faq-question">どのようなプロジェクトを手がけていますか？</h3>
                <p className="faq-answer">
                  インタラクティブな映像演出、プロジェクションマッピング、VR/AR/MRなどの体験型コンテンツ、
                  メディアアート作品など、デジタルとフィジカルの境界を曖昧にするような作品を中心に制作しています。
                </p>
              </div>
              
              <div className="faq-item">
                <h3 className="faq-question">制作の依頼から完成までどのくらいの期間がかかりますか？</h3>
                <p className="faq-answer">
                  プロジェクトの規模や内容によって異なりますが、一般的には企画から完成まで2〜3ヶ月程度を
                  目安としています。急ぎのプロジェクトについてはご相談ください。
                </p>
              </div>
              
              <div className="faq-item">
                <h3 className="faq-question">予算の目安を教えてください。</h3>
                <p className="faq-answer">
                  プロジェクトの内容や規模によって大きく異なります。
                  お問い合わせの際に予算の目安をお伝えいただければ、それに合わせたご提案をさせていただきます。
                </p>
              </div>
            </div>
          </ScrollAnimation>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
