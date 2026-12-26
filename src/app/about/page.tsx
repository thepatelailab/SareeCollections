import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function AboutUsPage() {
  return (
    <div className="bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-headline text-primary text-center mb-8">
            About My Crochet Hub
          </h1>
          <p className="text-lg text-center text-muted-foreground mb-12">
            Stitching stories of tradition and elegance, one knot at a time. Our mission is to be the premier <strong>crochet shop online in India</strong>, offering the finest collection of handcrafted crochet products made in India.
          </p>

          <div className="relative aspect-video mb-12">
            <img 
              src="https://picsum.photos/seed/crochet-team/1200/600" 
              alt="Our artisan team working on Indian crochet designs"
              className="object-cover w-full h-full rounded-lg shadow-lg"
              data-ai-hint="artisan working"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center mb-12">
            <div>
              <h2 className="text-3xl font-headline text-primary mb-4">Our Story</h2>
              <p className="text-muted-foreground leading-relaxed">
                Founded in 2024, My Crochet Hub started with a simple vision: to elevate the humble craft of crochet into a luxury lifestyle brand. We collaborate with master artisans from rural weaving clusters and urban studios to curate a collection that celebrates the intricate beauty of the hook and yarn.
                <br/><br/>
                We specialize in <strong>custom handmade gifts in India</strong>, ensuring that every piece carries the soul of its maker. We are dedicated to preserving these artisan skills while empowering the community that sustains them.
              </p>
            </div>
             <div>
              <img 
                src="https://picsum.photos/seed/crochet-weaving/600/400" 
                alt="Traditional Indian crochet designs in the making"
                className="object-cover w-full h-full rounded-lg shadow-lg"
                data-ai-hint="crochet craft"
              />
            </div>
          </div>
          
          <div className="text-center">
            <h2 className="text-3xl font-headline text-primary mb-8">Meet the Curators</h2>
            <div className="flex flex-wrap justify-center gap-8">
              <div className="flex flex-col items-center">
                <Avatar className="w-24 h-24 mb-4">
                  <AvatarImage src="https://picsum.photos/seed/person1/200" data-ai-hint="woman portrait" />
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
                <h3 className="font-semibold">Jane Doe</h3>
                <p className="text-muted-foreground text-sm">Founder & CEO</p>
              </div>
               <div className="flex flex-col items-center">
                <Avatar className="w-24 h-24 mb-4">
                  <AvatarImage src="https://picsum.photos/seed/person2/200" data-ai-hint="man portrait" />
                  <AvatarFallback>JS</AvatarFallback>
                </Avatar>
                <h3 className="font-semibold">John Smith</h3>
                <p className="text-muted-foreground text-sm">Head of Design</p>
              </div>
               <div className="flex flex-col items-center">
                <Avatar className="w-24 h-24 mb-4">
                  <AvatarImage src="https://picsum.photos/seed/person3/200" data-ai-hint="woman smiling" />
                  <AvatarFallback>AP</AvatarFallback>
                </Avatar>
                <h3 className="font-semibold">Anjali Patel</h3>
                <p className="text-muted-foreground text-sm">Curation Lead</p>
              </div>
            </div>
          </div>

          <div className="mt-20 p-10 bg-primary/5 rounded-[3rem] text-center">
             <h3 className="text-2xl font-headline text-primary mb-4">Indian Handmade Excellence</h3>
             <p className="text-muted-foreground max-w-2xl mx-auto italic">
               Whether you are looking for <strong>crochet gifts for women in India</strong> or <strong>buy crochet bags online</strong>, My Crochet Hub is your destination for authentic, high-quality, and ethically made treasures.
             </p>
          </div>

        </div>
      </div>
    </div>
  );
}
